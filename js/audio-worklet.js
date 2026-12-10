// Ejecutado en el hilo de audio: ventanas de ~10 ms, sin guardar muestras.
class ClapFeatures extends AudioWorkletProcessor{
 constructor(){super();this.n=0;this.sum=0;this.diff=0;this.peak=0;this.prev=0;this.window=Math.max(128,Math.round(sampleRate*.01));}
 process(inputs,outputs){const samples=inputs[0]?.[0];if(samples){for(const v of samples){this.sum+=v*v;this.diff+=(v-this.prev)**2;this.peak=Math.max(this.peak,Math.abs(v));this.prev=v;this.n++;if(this.n>=this.window){this.port.postMessage({rms:Math.sqrt(this.sum/this.n),pico:this.peak,agudos:Math.sqrt(this.diff/Math.max(this.sum,1e-12)),t:currentTime*1000});this.n=0;this.sum=0;this.diff=0;this.peak=0;}}}return true;}
}
registerProcessor('clap-features',ClapFeatures);
