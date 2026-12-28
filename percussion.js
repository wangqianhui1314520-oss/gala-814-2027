/* 814 晚会 | 单次敲鼓。预计算鼓膜、鼓腔与槌头，所有出声均经过主持台总推子。 */
(() => {
  'use strict';
  let buffer, source, gain;
  const limit=1.55;
  function samples(rate) {
    const data=new Float32Array(Math.round(rate*.408));
    const PI2=Math.PI*2;
    let peak=0, seed=814, noise=0;
    for(let i=0;i<data.length;i++){
      const t=i/rate;
      const p=PI2*(101*t+3.05*(1-Math.exp(-t/.021))+.73*(1-Math.exp(-t/.006)));
      const skin=Math.sin(p)*Math.exp(-t/.139)+.43*Math.sin(1.523*p+.3)*Math.exp(-t/.105);
      const wood=(.35*Math.sin(p*2.31)+.19*Math.sin(3.64*p+.55))*Math.exp(-t/.076);
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      noise=.65*noise+.35*(seed/2147483648-1);
      const stick=(.21*Math.sin(p*5.33)+.98*noise)*Math.exp(-t/.015);
      const env=Math.min(1,t/.0028)*Math.min(1,(data.length-i)/(rate*.056));
      data[i]=env*Math.tanh(1.95*(skin+wood+stick));
      peak=Math.max(peak,Math.abs(data[i]));
    }
    for(let i=0;i<data.length;i++)data[i]*=.97/(peak*limit);
    return data;
  }
  function stop(){
    if(!source)return;
    const t=gain.context.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(0,t,.004);
    source.stop(t+.022);source=null;
  }
  function set(percent){
    if(gain)gain.gain.value=Math.min(limit,Math.max(0,percent/100));
  }
  function play(ctx,master,percent){
    stop();
    if(!buffer||buffer.sampleRate!==ctx.sampleRate){
      const pcm=samples(ctx.sampleRate);
      buffer=ctx.createBuffer(1,pcm.length,ctx.sampleRate);
      buffer.getChannelData(0).set(pcm);
    }
    const b=source=ctx.createBufferSource(),g=gain=ctx.createGain();
    set(percent);b.buffer=buffer;b.connect(g);g.connect(master);
    b.onended=()=>{b.disconnect();g.disconnect();if(source===b)source=null};
    b.start();
  }
  window.Drum814={play,samples,stop,set};
})();
