'use strict';
// Render runs this before publishing public/. Never replace the original photos.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const sharp = require('sharp');
const site = path.resolve(__dirname, '../public');
const root = path.join(site, 'photos');
const gallery = path.join(root, 'gallery');
const output = path.join(root, 'optimized');
const valid = /\.(jpe?g|png|webp)$/i;
const sort = new Intl.Collator('en', {numeric:true, sensitivity:'base'});
const files = dir => fs.existsSync(dir) ? fs.readdirSync(dir, {withFileTypes:true})
  .filter(x=>x.isFile() && valid.test(x.name)).map(x=>x.name).sort(sort.compare) : [];
const asURL = p => path.relative(site,p).split(path.sep).map(encodeURIComponent).join('/');
const kb = n => (n/1000).toFixed(1)+' kB';
const writeJSON = (file,data) => fs.writeFileSync(path.join(root,file), JSON.stringify(data)+'\n');
sharp.concurrency(1);
sharp.cache(false);

function find(dir,stem,extensions) {
  if (!fs.existsSync(dir)) return '';
  const names = fs.readdirSync(dir, {withFileTypes:true}).filter(f=>f.isFile()).map(f=>f.name);
  for (const ext of extensions) {
    const name = names.find(n=>n.toLowerCase()===stem+'.'+ext);
    if (name) return path.join(dir,name);
  }
  return '';
}

async function preview(file,portrait=false) {
  // The gallery CSS already crops centrally to 4:5. Portraits keep their aspect ratio.
  const pipe = sharp(file).rotate().resize(portrait ?
    {width:1040,height:1500,fit:'inside',withoutEnlargement:true} :
    {width:560,height:700,fit:'cover',position:'centre',withoutEnlargement:true});
  let bytes;
  for (const quality of (portrait ? [82,76,70] : [78,70,62])) {
    bytes = await pipe.clone().webp({quality,effort:4}).toBuffer();
    if (bytes.length <= (portrait ? 240000 : 40000)) break;
  }
  if (!portrait && bytes.length>40000) {
    bytes = await sharp(file).rotate().resize(432,540,{fit:'cover',withoutEnlargement:true})
      .webp({quality:64,effort:4}).toBuffer();
  }
  const id = createHash('sha256').update(bytes).digest('hex').slice(0,24);
  const target = path.join(output,id+'.webp');
  fs.writeFileSync(target,bytes);
  return asURL(target);
}

async function build() {
  fs.mkdirSync(output,{recursive:true});
  const sources = [
    ...files(root).filter(n=>/^gallery-\d+\./i.test(n)).map(n=>path.join(root,n)),
    ...files(gallery).map(n=>path.join(gallery,n))
  ];
  const entries = [];
  let originalBytes=0,thumbBytes=0;
  for (const file of sources) {
    const src = asURL(file);
    const thumb = await preview(file);
    originalBytes += fs.statSync(file).size;
    thumbBytes += fs.statSync(path.join(site,thumb)).size;
    entries.push({src,thumb,alt:'Justine Froi and Marielle — photograph '+(entries.length+1)});
    if (entries.length===9) console.log('First 9 thumbnails: '+kb(thumbBytes)+' (originals '+kb(originalBytes)+')');
  }
  const media = {};
  for (const name of ['cover','story']) {
    const file = find(root,name,['webp','jpg','jpeg','png']);
    if (file) {
      const url = await preview(file,true);
      media[name] = fs.statSync(path.join(site,url)).size < fs.statSync(file).size ? url : asURL(file);
    }
  }
  const qr = find(path.join(site,'qr'),'gift',['png','jpg','jpeg','webp']);
  const music = find(path.join(site,'music'),'wedding',['mp3','mp4']);
  if (qr) media.qr=asURL(qr);
  if (music) media.music=asURL(music);
  writeJSON('invitation-media.json',media);
  writeJSON('gallery-manifest.json',entries);
  console.log('Wedding gallery: '+entries.length+' photos.');
  console.log('All thumbnails: '+kb(thumbBytes)+' (originals '+kb(originalBytes)+')');
}
build().catch(err=>{console.error('Gallery build failed:',err.message);process.exitCode=1});
