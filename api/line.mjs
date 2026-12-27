/* ---------- the spare line for the game inside Discord ----------
   Inside Discord a page can only talk to addresses that go through Discord's own proxy, and that proxy can't reach
   relays on unusual ports. The game first uses the /relay address set in the Discord app. If that fails, it uses this.
   This only passes bytes to a public relay and back. It never sees what is inside: every match is encrypted.
   It runs only while somebody is connected, and Vercel closes each connection after some minutes. The game reconnects by itself. */
import http from "node:http";
import tls from "node:tls";

const RELAYS={a:["mqtt.eclipseprojects.io",443],b:["broker.emqx.io",8084],c:["broker.hivemq.com",8884]};
const server=http.createServer((q,r)=>{r.writeHead(426,{"content-type":"text/plain"});r.end("This address is for the game's messages.")});

server.on("upgrade",(q,socket,head)=>{
 const to=RELAYS[new URL(q.url,"http://x").searchParams.get("r")||"a"],key=q.headers["sec-websocket-key"];
 socket.on("error",()=>{});
 if(!to||!/^[A-Za-z0-9+/=]{20,40}$/.test(key||""))return socket.end("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n");
 const up=tls.connect({host:to[0],port:to[1],servername:to[0],ALPNProtocols:["http/1.1"]},()=>{
  up.write(`GET /mqtt HTTP/1.1\r\nHost: ${to[0]}:${to[1]}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Protocol: mqtt\r\nSec-WebSocket-Key: ${key}\r\n\r\n`);
  if(head.length)up.write(head);
  up.pipe(socket);socket.pipe(up);
 });
 up.setTimeout(10000,()=>up.destroy());up.once("data",()=>up.setTimeout(0));
 up.on("error",()=>socket.destroy());up.on("close",()=>socket.destroy());socket.on("close",()=>up.destroy());
});
export default server;
