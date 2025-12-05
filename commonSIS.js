const common =  [
    //Verbose mode, Get: 'verbose?', Set: 'verbose mode'
    //Mode is (0-4) where 0=tagOff,broadcastOff; 1=tagOn,broadcastOff; 2=tagOn,broadcastOff; 3=tagOn,broadcastOn)
    //For maximum module usability use verbose mode 3 ('verbose 3').
    //It is important only for decode function (read device responses). It doesn't matter if you only use encode() function.
    {command: 'verbose', set: (mode)=>`\x1B${mode}CV\x0D`, get: ()=>`\x1BCV\x0D`, response: /Vrb(\d)/},

    //Get device model name: 'model?'
    {command: 'model', get: ()=>`1I`, response: /Inf01\*([\w ]+)/},

    //Get device description: 'description?'
    {command: 'description', get: ()=>`2I`, response: /Inf02\*([\w ]+)/},

    //IP timout for current session [s]
    {command: 'currentIPtimeout', get: ()=>`\x1B0TC\x0D`, set: (t)=>`\x1B0*${t}TC\x0D`, response: /Pti0\*(\d+)/, 
        param: {name: 'timeout', encode: (p)=> Math.floor((Number(p)/10)).toString(), decode: (p)=>Number(p)*10}
    },

    //Global IP timout [s]
    {command: 'IPtimeout', get: ()=>`\x1B1TC\x0D`, set: (t)=>`\x1B1*${t}TC\x0D`, response: /Pti1\*(\d+)/, 
        param: {name: 'timeout', encode: (p)=> Math.floor((Number(p)/10)).toString(), decode: (p)=>Number(p)*10}
    }

]

const Err = new Map([
    ['E01', 'Invalid input number'],
    ['E10', 'Invalid command'],
    ['E11', 'Invalid preset'],
    ['E12', 'Invalid port number'],
    ['E13', 'Invalid parameter'],
    ['E14', 'Not valid for this configuration'],
    ['E17', 'Invalid command for signal type'],
    ['E18', 'System timed out'],
    ['E22', 'Busy'],
    ['E23', 'Firmware update failure'],
    ['E24', 'Privilege violation'],
    ['E25', 'Device is not present'],
    ['E26', 'Maximum connections exceeded'],
    ['E27', 'Invalid event number'],
    ['E28', 'Bad file name or file not found'],
    ['E31', 'Attempt to break port pass-through when not set']
])

module.exports = {
    common,
    Err
}