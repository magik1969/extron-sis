/* ----- Extron MVC 121 Plus audio mixer ----- */
const MVC121Plus =  [
    //Variable Output Volume 
    //Get: 'volume?', Set: 'volume value', Increment: 'volume+', Decrement: 'volume-'
    //Return volume value. Value is (0-100)%, step 1
    {command: 'volume', set: (vol)=>`${vol}V`, get: ()=>`V`, inc: ()=>`+V`, dec: ()=>`-V`, response: /Vol(\d{1,3})/},

    //Mix point Mic/Line Gain or Attenuation Level
    //Get: 'inputGain? input', Set: 'inputGain input,value', Increment: 'inputGain+ input', Decrement: 'inputGain- input'
    //Return object {input: input, audio: value}
    //Input is number (1-3). Value is number (-24 to +12)dB, step 1
    {command: 'inputGain', set: (inp, val)=>`${inp}*${val}G`, get: (inp)=>`${inp}G`, inc: (inp)=>`${inp}+G`, dec: (inp)=>`${inp}-G`, response: /In(?<input>\d+) Aud(?<audio>-?\d{1,2})/},

    //Mute/unmute Variable output
    //Mute: 'mute 1'; unmute: 'mute 0'; get mute status: 'mute?'
    //Return 0 or 1
    {command: 'mute', set: (onoff)=>`${onoff}Z`, get: ()=>`Z`, response: /Amt([01])/},

    //Device temperature
    //Get: 'temperature?`. Return temperature in Celsius 
    {command: 'temperature', get: ()=>`20S`, response: /Sts20\*(\d{1,3})/},
]
module.exports = {
    MVC121Plus
}