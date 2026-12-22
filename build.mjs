import {cpSync,writeFileSync,existsSync} from 'node:fs'
if(existsSync('.env.local'))process.loadEnvFile('.env.local')
const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
if(!url?.startsWith('https://')||!key?.startsWith('sb_publishable_'))throw Error('Supabase adresini ve yayımlanabilir anahtarı kontrol edin.')
cpSync('src','dist',{recursive:true})
writeFileSync('dist/config.js','window.config='+JSON.stringify({url,key}))
