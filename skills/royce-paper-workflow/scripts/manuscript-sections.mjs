// Locate one section in ATX Markdown or a single-line LaTeX heading.
export function section(text, selector) {
  const lines=text.split('\n'), manuscript=[], headings=[];
  let fence=null, literal=null, comment=false;
  for(let i=0;i<lines.length;i++){
    const line=lines[i];
    if(/^\s*<!--/.test(line)) comment=true;
    if(comment){ if(line.includes('-->')) comment=false; continue; }
    const marker=line.match(/^ {0,3}(\x60{3,}|~{3,})(.*)$/);
    if(fence){
      if(marker&&marker[1][0]===fence[0]&&marker[1].length>=fence.length&&!marker[2].trim()) fence=null;
      continue;
    }
    if(literal){if(line.trim()==='\\end{'+literal+'}') literal=null;continue;}
    if(marker){fence=marker[1];continue;}
    const verb=line.match(/^\s*\\begin\{(verbatim\*?|lstlisting|minted)\}/);
    if(verb){literal=verb[1];continue;}
    const md=line.match(/^ {0,3}(#{1,6})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/);
    const tex=line.match(/^\s*\\(chapter|section|subsection|subsubsection|paragraph|subparagraph)\*?(?:\[[^\]]*\])?\{([^{}]+)\}(?:\s*\\label\{[^{}]+\})?\s*(?:%.*)?$/);
    if(!/^\s*%/.test(line)) manuscript[i]=line;
    if(md) headings.push({i,level:md[1].length,title:md[2].trim()});
    if(tex) headings.push({i,tex:true,level:['chapter','section','subsection','subsubsection','paragraph','subparagraph'].indexOf(tex[1])+1,title:tex[2].trim()});
  }
  const parents=[];
  for(const h of headings){
    while(parents.length&&parents.at(-1).level>=h.level) parents.pop();
    parents.push(h);
    h.path=parents.map(x=>x.title);
  }
  const matches=headings.filter(h=>selector.length===1?h.title===selector[0]:
    h.path.length===selector.length&&h.path.every((title,j)=>title===selector[j]));
  if(matches.length!==1) return null;
  const h=matches[0], end=headings.find(x=>x.i>h.i&&x.level<=h.level)?.i??lines.length;
  return manuscript.slice(h.i+1,end).map(x=>{
    if(!x||!h.tex) return x??'';
    for(let i=0;i<x.length;i++){
      if(x[i]!=='%') continue;
      let escaping=0;
      for(let j=i-1;j>=0&&x[j]==='\\';j--) escaping++;
      if(escaping%2===0) return x.slice(0,i);
    }
    return x;
  }).join('\n');
}
