// Small safe Markdown subset: return text tokens; never parse HTML or create URLs.
export function statementBlocks(source = '') {
  const blocks=[];let paragraph=[],list=[],code=null;
  const flush=()=>{if(paragraph.length){blocks.push({type:'paragraph',text:paragraph.join('\n')});paragraph=[];}if(list.length){blocks.push({type:'list',items:list});list=[];}};
  for(const line of source.split('\n')){
    if(line.trim().startsWith('```')){if(code!==null){blocks.push({type:'code',text:code.join('\n')});code=null;}else{flush();code=[];}continue;}
    if(code!==null){code.push(line);continue;}
    if(!line.trim()){flush();continue;}
    if(/^#{1,6}\s/.test(line)){flush();blocks.push({type:'heading',text:line.replace(/^#{1,6}\s+/, '')});}
    else if(/^\s*[-*]\s/.test(line)){if(paragraph.length)flush();list.push(line.replace(/^\s*[-*]\s+/,''));}
    else{if(list.length)flush();paragraph.push(line);}
  }
  if(code!==null)blocks.push({type:'code',text:code.join('\n')});flush();return blocks;
}
