// Technical web export only: preserve generated alpha and dithered detail.
// Usage: node scripts/prepare-artwork.mjs /path/to/flowers.png [/path/to/forest.png]
import sharp from 'sharp'
const [flowers,forest]=process.argv.slice(2)
if(!flowers)throw Error('Supply the floral engraving source PNG path.')
const assets=[[flowers,'epic-flowers',480],...(forest?[[forest,'forest-guardian',360]]:[])]
for(const [source,name,size]of assets){
 const indexed=await sharp(source).resize(size,size,{fit:'inside'}).grayscale().png({palette:true,colours:8,dither:1,compressionLevel:9,effort:10}).toBuffer()
 const output=await sharp(indexed).webp({lossless:true,effort:6}).toFile(`public/artwork/${name}.webp`)
 console.log(`${name}: ${output.width}×${output.height}, ${output.size} bytes`)
}
