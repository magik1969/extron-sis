/* ----- DMP Plus series audio matrix/mixer. ----- */

//Inputs and outputs points
const DSPOID = [
    //Mic/Line Input Gain
    ['MicLineInp1', '40000'],
    ['MicLineInp2', '40001'],
    ['MicLineInp3', '40002'],
    ['MicLineInp4', '40003'],
    ['MicLineInp5', '40004'],
    ['MicLineInp6', '40005'],
    ['MicLineInp7', '40006'], 
    ['MicLineInp8', '40007'],
    ['MicLineInp9', '40008'],
    ['MicLineInp10', '40009'],
    ['MicLineInp11', '40010'],
    ['MicLineInp12', '40011'],
    //Mic/Line Pre-mixer Gain
    ['MicLinePreInp1', '40100'],
    ['MicLinePreInp2', '40101'],
    ['MicLinePreInp3', '40102'],
    ['MicLinePreInp4', '40103'],
    ['MicLinePreInp5', '40104'],
    ['MicLinePreInp6', '40105'],
    ['MicLinePreInp7', '40106'],
    ['MicLinePreInp8', '40107'],
    ['MicLinePreInp9', '40108'],
    ['MicLinePreInp10', '40109'],
    ['MicLinePreInp11', '40110'],
    ['MicLinePreInp12', '40111'],
    //Line Output Attenuation
    ['LineOut1', '60000'],
    ['LineOut2', '60001'],
    ['LineOut3', '60002'],
    ['LineOut4', '60003'],
    ['LineOut5', '60004'],
    ['LineOut6', '60005'],
    ['LineOut7', '60006'],
    ['LineOut8', '60007'],
    //Line Output Post‑mixer Trim
    ['LinePostOut1', '60100'],
    ['LinePostOut2', '60101'],
    ['LinePostOut3', '60102'],
    ['LinePostOut4', '60103'],
    ['LinePostOut5', '60104'],
    ['LinePostOut6', '60105'],
    ['LinePostOut7', '60106'],
    ['LinePostOut8', '60107'],
    //Mic/Line Input to Analog and Aux Output Mix Matrix
]

//Inputs and outputs for matrix cross points
const DSPMatrix = [
    //Mic/Line Inputs
    ['Mic1', '200'],
    ['Mic2', '201'],
    ['Mic3', '202'],
    ['Mic4', '203'],
    ['Mic5', '204'],
    ['Mic6', '205'],
    ['Mic7', '206'],
    ['Mic8', '207'],
    ['Mic9', '208'],
    ['Mic10', '209'],
    ['Mic11', '210'],
    ['Mic12', '211'],
    //Analog outputs
    ['Out1', '00'],
    ['Out2', '01'],
    ['Out3', '02'],
    ['Out4', '03'],
    ['Out5', '04'],
    ['Out6', '05'],
    ['Out7', '06'],
    ['Out8', '07'],
]

const DMP128Plus =  [
    /*
    Audio Level Control
    Get: 'gain? target', Set: 'gain target,value'.
    Target is one of audio input or output control points name (see DSPOID const).
    Value is gain/attenuation level in dB
    The command format is the same regardless of the control point, but the acceptable gain range varies depending on the control point.
    The mic/line input gain range is -18 dB to +80 dB in 0.1 dB increments when the source is set to analog.
    The mic/line input gain range is -18 dB to +24 dB in 0.1 dB increments when the source is set to a digital input
    The pre-mixer gain and virtual return gain range is -100 dB to +12 dB in 0.1 dB increments.
    The post-mixer trim gain range is -12 dB to +12 dB in 0.1 dB increments.
    The output attenuation gain range is -100 dB to 0 dB in 0.1 dB increments.
    */
    {command: 'gain', set: (target, value)=>`\x1BG${target}*${value}AU\x0D`, get:(target)=>`\x1BG${target}AU\x0D`, response: /DsG(\d{5})\*([\d-]+)/,
        param: [
            {name: 'target', dic: DSPOID},
            {name: 'value', encode: (p)=> (Number(p)*10).toString(), decode: (p)=>Number(p)/10}
        ]
    },
    /*
    Audio Mute
    Mute/unmute audio for a target: input, output or cross point
    Get: 'audioMute? target', Set: 'audioMute target,value'
    Value can be mute/unmute/1/0.
    Target is audio input, output or other control point name (see DSPOID const).
    Target can also be a mix-point (cross point) for input-output matrix cross.
    In this case, a target name is in a form 'inputName-outputName'. See DSPMatrix const for names.
    Example: 'audioMute Mic1-Out2,mute'. This disables (mutes) routing between Mic1 input and Out2 output (OID: 20001)
    */
    {command: 'audioMute', set: (tar, val)=>`\x1BM${tar}*${val}AU\x0D`, get: (tar)=>`\x1BM${tar}AU\x0D`, response: /DsM(\d{5})\*([\d-]+)/,
        param: [
            {name: 'target', dic: DSPOID,
                encode: (name)=>{   //not a safe code, run in try{}
                    let r = /(\w+)-(\w+)/.exec(name);
                    return `${DSPMatrix.find(el=>el[0]==r[1])[1]}${DSPMatrix.find(el=>el[0]==r[2])[1]}`
                },
                decode: (tar)=>{    //not a safe code, run in try{}
                    return `${DSPMatrix.find(el=>el[1]==tar.slice(0,3))[0]}-${DSPMatrix.find(el=>el[1]==tar.slice(3))[0]}`
                }
            },
            {name: 'value', dic: [['mute', '1'], ['unmute', '0']]}
        ]
    }
]

module.exports = {
    DMP128Plus
}