const serialDefaults = {
	baudRate: 38400,
	dataBits:8,
	parity: 'none',
	stopBits: 1
}
const tcpDefaults = {
	port: 23
}
const optionsDefaults = {
    disconnect: false,
	encoding: 'latin1',
    rDuration: 500,
    wDuration: 700,
    splitter: {
		delimiter: '\r\n',
		includeDelimiter: false
	}
}

// commands array keeps current set of SIS commands
let commands = require('./commonSIS').common
// errors Map keeps SIS errors set
let errors = require('./commonSIS').Err

/**
 * @param {string} mod - a filename for node JS module containing commands definitions
 * @param  {...string} consts - a set of const(s) to load commands from
 * @returns {Object[]} - loaded command objects as single, concated array
 */
function load(mod, ...consts){
	let cmds =[]
	let m
	try{
		m = require(mod)
	}
	catch(err){
		console.error(err)
		return cmds
	}
	consts.forEach(cs => {
		if(m[cs])
			cmds = cmds.concat(m[cs])
	})
	commands = commands.concat(cmds)
	return cmds;
}

/**
 * Encode command for device using SIS
 * @param {string} cmd  - command to encode
 * @returns {Object} cmdObj - an object containing encoded data and some other properties
 */
function encode(cmd){
    let cmdObj = {
        command: cmd
    }
    let res = /(?<name>\w+)(?<mode>[\?+-])? ?(?<params>[\w-, ]*)/.exec(cmd);
    if(!res){
		cmdObj['status'] = 'Err'
		cmdObj['more'] = 'Wrong command format'
		return cmdObj;
	}
    let name = res.groups.name;
	let mode = res.groups.mode;
	let params = res.groups.params;
    let pars = [];
	if(typeof params !== 'undefined'){
		pars = params.split(','); //as array
		pars = pars.map(val => val.trim());
	}
    let cmdef = commands.findLast(el => el.command.toLowerCase() == name.toLowerCase());
    if(!cmdef){ //TODO: native commands support
        cmdObj['status'] = 'Err'
		cmdObj['more'] = 'Command not defined'
		return cmdObj;
    }
	let pardef; //params definition as array from data.js
	if(Array.isArray(cmdef.param))
		pardef = cmdef.param;
	else{
		pardef = [];
		pardef.push(cmdef.param);
	}

	pars = pars.map((par, i) => {
		let mapped = par;
		try{ //find in dictionary	
			let found = pardef[i].dic.find(el => mapped.toUpperCase() == el[0].toUpperCase());
			mapped = found[1];}
		catch (err){}
		try{ //use encode() function
			let encoded = pardef[i].encode(mapped)
			mapped = encoded;
		}
		catch (err){}
		return mapped;
	})

    let encStr = '';
    if(mode == '?'){ //get
		encStr = cmdef.get(...pars);
		cmdObj['duration'] = optionsDefaults.rDuration;
	}
	else if(mode == '+'){ //increment
		encStr = cmdef.inc(...pars)
		cmdObj['duration'] = optionsDefaults.wDuration;
	}
	else if(mode == '-'){ //decrement
		encStr = cmdef.dec(...pars);
		cmdObj['duration'] = optionsDefaults.wDuration;
	}
    else{ //set
		encStr = cmdef.set(...pars)
		cmdObj['duration'] = optionsDefaults.wDuration;
	}

    cmdObj['encodedStr'] = encStr;
    cmdObj['encoded'] = Buffer.from(encStr, optionsDefaults.encoding);
    return cmdObj;
}

/**
 * Decode response from device to useful form
 * @param {Buffer|string} data  - data to decode
 * @returns {Object} response - an response object
 */
function decode(data){
    let response = {};
    response['raw'] = data;
    let str = data.toString(optionsDefaults.encoding);
    response['rawStr'] = str;
	let cmdef;
	try{
		cmdef = commands.findLast(el => el.response.test(str.trim()))
	}
	catch(err){
		response['status'] = 'Decode error';
		response['more'] = err;
		return response;
	}
	if(!cmdef){
		if(errors.has(str)){
			response['status'] = 'SIS error';
			response['more'] = errors.get(str);
		}
		else if(str.trim() == 'Password:'){
			response['status'] = 'Password request';
			response['req'] = 'password'
		}
		else{
			response['status'] = 'Decode warning '
			response['more'] = 'Can not decode response';
		}
		return response;
	}
	response['req'] = cmdef.command;

	let pardef; //param definition as array from 
	if(Array.isArray(cmdef.param))
		pardef = cmdef.param;
	else{
		pardef = [];
		pardef.push(cmdef.param);
	}

	let res = cmdef.response.exec(str);
	let vals = Array.from(res); vals.shift();
	response['extra'] = [...vals];
	vals = vals.map((val, ind) => { // try to use dictionaries for values
		try{
			const dicval = pardef[ind].dic.find(el => el[1] == val);
			if(Array.isArray(dicval[0]))
				return dicval[0][0];
			else
				return dicval[0];
		}
		catch(err){
			return val;
		}
	})
	vals = vals.map((val, ind) => {	//try to use decode() function
		try{
			const getval = pardef[ind].decode(val);
			return getval;
		}
		catch(err){
			return val;
		}
	})

	if(vals.length == 1) //single value
		response['value'] = vals[0];
	else{ //multiple values 
		let ov = {};
		vals.forEach((val, ind) => {
			ov[pardef[ind].name] = val; //maybe try-catch will be safer
		})
		response['value'] = ov;
	}

    return response;
}

module.exports = {
	load,
	encode,
	decode,
	commands,
	serialDefaults,
	tcpDefaults,
	optionsDefaults,
};