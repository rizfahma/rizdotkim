// Technical export only: preserve the generated illustration's alpha and dithered detail.
// Usage: node scripts/prepare-artwork.mjs /path/to/mountain.png /path/to/forest.png
import sharp from 'sharp'
const [mountain,forest]=process.argv.slice(2)
if(!mountain||!forest)throw Error('Supply both approved source PNG paths.')
for(const [source,name,size]of [[mountain,'mountain-guardian',480],[forest,'forest-guardian',360]]){
 const indexed=await sharp(source).resize(size,size,{fit:'inside'}).png({palette:true,colours:8,dither:1,compressionLevel:9,effort:10}).toBuffer()
 const output=await sharp(indexed).webp({lossless:true,effort:6}).toFile(`public/artwork/${name}.webp`)
 console.log(`${name}: ${output.width}×${output.height}, ${output.size} bytes`)
}
