/* A machine with no graphics chip can still run the checks that only measure where the men and the ball are (31 December 2026).
   On a Mac: its own chip, as before. Anywhere else: the software one, called a chip so the page takes its full 3D path, and nothing is painted.
     launch({args:chip.args}); await page.addInitScript(chip.init)      before the page's own scripts.   Not for a check that looks at the picture. */
const mac=process.platform==='darwin';
module.exports={ mac, args:mac?['--use-angle=metal']:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
  init:mac?()=>{}:()=>{ const P=WebGL2RenderingContext.prototype, g0=P.getParameter, c0=HTMLCanvasElement.prototype.getContext;
    P.getParameter=function(k){ return k===37446||k===this.RENDERER?'a chip, for a test':g0.call(this,k) };   // 37446: UNMASKED_RENDERER_WEBGL
    HTMLCanvasElement.prototype.getContext=function(t,o){ return c0.call(this,t,o&&o.failIfMajorPerformanceCaveat?Object.assign({},o,{failIfMajorPerformanceCaveat:false}):o) };
    ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'].forEach(k=>{ P[k]=function(){} }) } };
