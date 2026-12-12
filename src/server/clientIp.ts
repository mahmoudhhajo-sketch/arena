import {isIP} from 'node:net';
/** Railway's public HTTP edge overwrites X-Real-IP. Never trust it outside Railway. */
export function clientAddress(req:any){
 const railway=!!process.env.RAILWAY_ENVIRONMENT;
 const raw=railway?req.headers?.['x-real-ip']:(req.socket?.remoteAddress||req.ip);
 const value=typeof raw==='string'?raw.trim().replace(/^::ffff:/i,''):'';
 return {ip:isIP(value)?value:null,ipSource:railway?'railway-x-real-ip-v1':'direct-v1'};
}
