"""Optional Chromium UI QA. Runs actual HTML, Canvas and PDF code from local files in a test document.
Extension APIs and capture storage are simulated; this is not a native browser permission/capture test.
Requires playwright and a Chromium executable. Outputs files outside the repo.
"""
import argparse, base64, io, pathlib, re
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parents[1]

def main():
    a=argparse.ArgumentParser();a.add_argument('--browser',default=None);a.add_argument('--output',required=True);args=a.parse_args()
    output=pathlib.Path(args.output).resolve();output.mkdir(parents=True,exist_ok=True)
    count=0
    def ok(name,condition=True):
        nonlocal count
        assert condition,name
        count+=1;print(f'[PASS] {name}',flush=True)
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.browser,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
            ctx=browser.new_context(viewport={'width':1360,'height':880},accept_downloads=True)
            def code(*files):
                return '\n'.join(re.sub(r'^import .*?;\s*', '', (ROOT/f).read_text(), flags=re.M).replace('export class ', 'class ').replace('export function ', 'function ').replace('export async function ', 'async function ').replace('export const ', 'const ') for f in files)
            def load_ui(page,folder,js):
                html=(ROOT/folder/'index.html').read_text()
                html=re.sub(r'<link rel="stylesheet" href="styles.css">',lambda m:'<style>'+(ROOT/folder/'styles.css').read_text()+'</style>',html)
                html=re.sub(r'<script type="module" src="app.js"></script>','',html)
                html=html.replace('../icons/icon48.png','data:image/png;base64,'+base64.b64encode((ROOT/'icons/icon48.png').read_bytes()).decode())
                page.set_content(html)
                page.add_script_tag(content=js,type='module')
            mock="""globalThis.chrome={storage:{local:{get:async()=>({language:globalThis.qaLang||'en'}),set:async(o)=>{globalThis.qaLang=o.language}},session:{get:async()=>({})}},runtime:{sendMessage:async(m)=>{(globalThis.qaMessages??=[]).push(m);return m.type==='status'?{busy:false,done:0,total:0}:{ok:true}},onMessage:{addListener:fn=>{globalThis.qaReceive=fn}}}};"""
            page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.set_content((ROOT/'tests/fixtures/demo.html').read_text());page.wait_for_timeout(100)
            original=page.screenshot();ok('demo image has native viewport size',Image.open(io.BytesIO(original)).size==(1360,880))
            # Exercise real source-page scroll and restoration without privileged injection.
            page.add_script_tag(content=code('core/page.js'));result=page.evaluate("""async()=>{document.documentElement.style.setProperty('scroll-behavior','smooth','important');window.scrollTo({top:170,behavior:'instant'});const before=scrollY;const b=pageAction('prepare','qa');const m=pageAction('scroll','qa',0,500);pageAction('restore','qa');return {before,after:scrollY,position:m.y,priority:document.documentElement.style.getPropertyPriority('scroll-behavior'),style:document.documentElement.style.scrollBehavior,original:b.h};}""")
            ok('actual page restores scroll and exact style priority',result['before']==result['after']==170 and result['position']==500 and result['priority']=='important' and result['style']=='smooth')
            b64=base64.b64encode(original).decode()
            page.set_viewport_size({'width':410,'height':490});load_ui(page,'popup',mock+'\n'+code('core/i18n.js','popup/app.js'));page.wait_for_timeout(200);ok('popup two modes in English',page.locator('[data-mode]').evaluate_all('(els)=>els.map(e=>e.dataset.mode)')==['visible','full']);ok('popup version',page.locator('footer span:last-child').inner_text()=='0.1.5');page.locator('body').screenshot(path=str(output/'popup-en.png'))
            page.locator('#lang').click();ok('popup switches RTL',page.locator('html').get_attribute('dir')=='rtl');ok('popup two modes in Arabic',page.locator('[data-mode]').count()==2);page.locator('body').screenshot(path=str(output/'popup-ar.png'));page.locator('#lang').click()
            def check_popup_layout(language):
                layout=page.evaluate("""()=>{
                  const root=document.documentElement, body=document.body;
                  const header=document.querySelector('header'), title=header.querySelector('h1');
                  const lang=document.querySelector('#lang'), icon=header.querySelector('img');
                  const box=e=>e.getBoundingClientRect();
                  const hr=box(header), lr=box(lang), tr=box(title), ir=box(icon);
                  const range=document.createRange();range.selectNodeContents(lang);
                  const text=range.getBoundingClientRect();
                  const cards=[...document.querySelectorAll('.capture')];
                  const within=(a,b)=>a.left>=b.left-.1 && a.right<=b.right+.1;
                  const overlap=(a,b)=>a.left<b.right-.1 && b.left<a.right-.1;
                  return {width:box(body).width, horizontal:root.scrollWidth<=root.clientWidth,
                    headerFit:[lr,tr,ir].every(r=>within(r,hr))&&!overlap(lr,tr)&&!overlap(ir,tr)&&!overlap(lr,ir),
                    languageFit:lr.width>=104 && within(text,lr) && lang.scrollWidth<=lang.clientWidth && text.height<=lr.height,
                    outerRadius:parseFloat(getComputedStyle(body).borderTopLeftRadius),
                    cardRadius:cards.every(c=>parseFloat(getComputedStyle(c).borderTopLeftRadius)>=24),
                    cardFit:cards.every(c=>within(box(c),box(body))&&c.scrollWidth<=c.clientWidth),
                    footerFit:document.querySelector('footer').scrollWidth<=document.querySelector('footer').clientWidth};
                }""")
                ok(language+' popup width 410 and no horizontal overflow',layout['width']==410 and layout['horizontal'])
                ok(language+' header and full language label fit',layout['headerFit'] and layout['languageFit'])
                ok(language+' rounded shell and cards',layout['outerRadius']==26 and layout['cardRadius'])
                ok(language+' cards and footer fit',layout['cardFit'] and layout['footerFit'])
            check_popup_layout('English')
            page.locator('#lang').click();check_popup_layout('Arabic');page.locator('#lang').click()
            page.set_viewport_size({'width':260,'height':490})
            ok('initial small sizing viewport does not shrink intrinsic popup width',page.locator('body').evaluate('(e)=>e.getBoundingClientRect().width')==410)
            page.set_viewport_size({'width':410,'height':490})
            for mode in ['visible','full']:
                page.locator(f'[data-mode="{mode}"]').click();ok('popup dispatches '+mode,page.evaluate('qaMessages.at(-1)')=={'type':'capture','mode':mode});ok('both buttons disabled while busy',page.locator('[data-mode]:disabled').count()==2)
                page.evaluate("qaReceive({type:'progress',done:1,total:2})");ok('progress visible during '+mode,page.locator('#progress').is_visible() and page.locator('#bar').evaluate('(e)=>e.value===1 && e.max===2'));page.locator('#cancel').click();ok('cancel dispatches request',page.evaluate('qaMessages.at(-1)')=={'type':'cancel'});page.evaluate("qaReceive({type:'captureError',message:'cancelled'})");ok('buttons restored after '+mode+' cancellation',page.locator('[data-mode]:enabled').count()==2 and page.locator('#error').is_visible())
            page.set_viewport_size({'width':1360,'height':880});editor=ctx.new_page();editor.on('pageerror',lambda e:errors.append(str(e)));page=editor;store=f"async function loadCapture(){{return {{blob:new Blob([Uint8Array.from(atob('{b64}'),x=>x.charCodeAt(0))],{{type:'image/png'}}),mode:'visible'}};}} async function deleteCapture(){{}}";load_ui(page,'editor',mock+'\n'+store+'\n'+code('core/geometry.js','core/history.js','core/pdf.js','core/render.js','core/i18n.js','editor/app.js')+'\n globalThis.qaExport=exportImage;');page.wait_for_selector('#main:visible');ok('editor loads captured PNG via simulated storage',page.locator('#dimensions').inner_text()=='1360 × 880 px');page.screenshot(path=str(output/'editor-en.png'))
            def drag(x1,y1,x2,y2):
                r=page.locator('#overlay').bounding_box();page.mouse.move(r['x']+r['width']*x1,r['y']+r['height']*y1);page.mouse.down();page.mouse.move(r['x']+r['width']*x2,r['y']+r['height']*y2,steps=8);page.mouse.up()
            def size():return page.locator('#canvas').evaluate('(c)=>[c.width,c.height]')
            drag(.1,.1,.8,.8);ok('crop selection enables apply',page.locator('#apply').is_enabled());page.locator('#apply').click();cropped=size();ok('crop changes physical dimensions',cropped[0]<1360 and cropped[1]<880)
            page.locator('#undo').click();ok('undo restores original dimensions',size()==[1360,880]);page.locator('#redo').click();ok('redo restores crop',size()==cropped)
            page.locator('#rotate').click();ok('rotation swaps native dimensions',size()==cropped[::-1]);page.locator('#undo').click()
            page.locator('[data-tool="resize"]').click();page.locator('#newW').fill('600');page.locator('#apply').click();ok('resize applies ratio',size()[0]==600 and abs(size()[1]-round(600*cropped[1]/cropped[0]))<=1)
            before=page.locator('#canvas').evaluate('(c)=>c.toDataURL()');page.locator('[data-tool="rect"]').click();drag(.1,.1,.7,.6);ok('rectangle edits actual canvas pixels',page.locator('#canvas').evaluate('(c)=>c.toDataURL()')!=before)
            for tool in ['arrow','draw','blur']:
                before=page.locator('#canvas').evaluate('(c)=>c.toDataURL()');page.locator(f'[data-tool="{tool}"]').click();drag(.2,.2,.85,.75);ok(tool+' changes pixels',page.locator('#canvas').evaluate('(c)=>c.toDataURL()')!=before)
            page.locator('[data-tool="text"]').click();page.locator('#annotation').fill('PageSnap');before=page.locator('#canvas').evaluate('(c)=>c.toDataURL()');r=page.locator('#overlay').bounding_box();page.mouse.click(r['x']+20,r['y']+20);ok('text draws to canvas',page.locator('#canvas').evaluate('(c)=>c.toDataURL()')!=before)
            page.locator('#lang').click();ok('editor RTL preserves dimensions and undo history',page.locator('html').get_attribute('dir')=='rtl' and page.locator('#undo').is_enabled());page.screenshot(path=str(output/'editor-ar.png'))
            page.locator('#lang').click()
            for fmt,kind in [('png','PNG'),('jpg','JPEG'),('webp','WEBP'),('pdf','PDF')]:
                page.locator(f'[data-format="{fmt}"]').click()
                with page.expect_download(timeout=10000) as d:page.locator('#save').click()
                dst=output/f'export.{fmt}';d.value.save_as(dst)
                if fmt=='pdf':ok('PDF download has valid header and EOF',dst.read_bytes().startswith(b'%PDF-1.4') and dst.read_bytes().rstrip().endswith(b'%%EOF'))
                else:
                    im=Image.open(dst);im.load();ok(f'{fmt.upper()} download decodes at edited dimensions',im.format==kind and list(im.size)==size())
            tall=page.evaluate("""async()=>{const exportImage=globalThis.qaExport;const c=document.createElement('canvas');c.width=600;c.height=3200;const x=c.getContext('2d');for(let y=0;y<c.height;y+=400){x.fillStyle=y%800?'#37584c':'#c69c78';x.fillRect(0,y,c.width,400);}const b=await exportImage(c,'pdf');const bytes=new Uint8Array(await b.arrayBuffer());let s='';for(const n of bytes)s+=String.fromCharCode(n);return btoa(s);}""")
            (output/'tall.pdf').write_bytes(base64.b64decode(tall));ok('tall PDF generated with multiple pages',b'/Count 4' in (output/'tall.pdf').read_bytes())
            page.on('dialog',lambda d:d.accept());page.locator('#reset').click();ok('reset restores original',size()==[1360,880]);ok('no JavaScript page errors',not errors);browser.close()
    finally:pass
    print(f'[SUMMARY] {count} browser checks passed')
if __name__=='__main__':main()
