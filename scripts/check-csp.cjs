// Run node scripts/check-csp.cjs before deploying this portfolio.
function check(html,config){
 const crypto=require('node:crypto')
 const scripts=[...html.replace(/\r\n?/g,'\n').matchAll(/<script>([\s\S]*?)<\/script>/gi)]
 if(scripts.length!==1)throw Error('Review inline script count or markup')
 const hash=crypto.createHash('sha256').update(scripts[0][1]).digest('base64')
 const policy=config.globalHeaders['Content-Security-Policy']
 const sources=policy.split(';').map(x=>x.trim().split(/\s+/)).find(x=>x[0]==='script-src')
 if(!sources?.includes("'sha256-"+hash+"'"))throw Error('Expected script-src hash sha256-'+hash)
}
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8')
check(html,require('../staticwebapp.config.json'))
console.log('Portfolio script hash matches the CSP')
