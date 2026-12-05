// Local PeerJS broker for the game-link test: node tests/peer_server.js <port>   (needs `npm install --no-save peer`)
const {PeerServer}=require('peer'); PeerServer({port:+process.argv[2]||9000,host:'0.0.0.0',path:'/',allow_discovery:false});
console.log('ready');
