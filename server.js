const webSocket = require('ws');
const wss = new webSocket.Server({port:3000});
let countPeople = 0;
wss.on('connection',()=>{
countPeople++;
console.log(`Client connected! ${countPeople}`);
// I have to let people know about this new joining
})
