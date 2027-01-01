"use client";
import {useEffect,useRef} from "react";
import {Bold,Italic,Underline,Link2,Heading2,Heading3,Palette} from "lucide-react";

export function RichTextEditor({value,onChange,placeholder="Write a description…"}){
 const ref=useRef(null);
 useEffect(()=>{if(ref.current&&ref.current.innerHTML!==value)ref.current.innerHTML=value||"";},[value]);
 function command(name,arg=null){ref.current?.focus();document.execCommand(name,false,arg);onChange(ref.current?.innerHTML||"");}
 function addLink(){const url=window.prompt("Enter a URL (https://…)");if(!url)return;try{const parsed=new URL(url);if(!["http:","https:","mailto:"].includes(parsed.protocol))throw new Error();command("createLink",parsed.href);}catch{window.alert("Enter a valid http, https or email link.");}}
 const tools=[["bold","Bold",<Bold size={16}/>],["italic","Italic",<Italic size={16}/>],["underline","Underline",<Underline size={16}/>],["h2","Heading 2",<Heading2 size={16}/>],["h3","Heading 3",<Heading3 size={16}/>]];
 return <div className="nh-rich-editor"><div className="nh-rich-toolbar" aria-label="Text formatting">
 {tools.map(([cmd,label,icon])=><button key={cmd} type="button" title={label} aria-label={label} onMouseDown={e=>e.preventDefault()} onClick={()=>command(cmd==="h2"||cmd==="h3"?"formatBlock":cmd,cmd==="h2"?"h2":cmd==="h3"?"h3":null)}>{icon}</button>)}
 <button type="button" title="Add link" aria-label="Add link" onMouseDown={e=>e.preventDefault()} onClick={addLink}><Link2 size={16}/></button>
 <label className="nh-rich-color" title="Text colour"><Palette size={16}/><input aria-label="Text colour" type="color" defaultValue="#b51c58" onChange={e=>command("foreColor",e.target.value)}/></label>
 </div><div ref={ref} className="nh-rich-editable" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" data-placeholder={placeholder} onInput={e=>onChange(e.currentTarget.innerHTML)}/><p className="nh-rich-help">Select text, then apply formatting. Links open in a new tab.</p></div>;
}

function cleanDescription(input=""){
 let html=String(input).replace(/<\s*(script|style|iframe|object)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,"");
 html=html.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,"");
 html=html.replace(/\s+(href)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/gi,(_,a,_v,d,s,u)=>{const url=d??s??u??"";return /^(https?:|mailto:)/i.test(url)?' href="'+url.replace(/"/g,"&quot;")+'"':"";});
 html=html.replace(/\s+style\s*=\s*("([^"]*)"|'([^']*)')/gi,(_,v,d,s)=>{const color=(d??s??"").match(/(?:^|;)\s*color\s*:\s*(#[0-9a-f]{3,8}|rgb\([\d\s,%]+\)|[a-z]{3,20})\s*(?:;|$)/i);return color?' style="color:'+color[1]+'"':"";});
 return html.replace(/<(?!\/?(?:p|br|strong|b|em|i|u|a|h2|h3|h4|ul|ol|li|span)\b)[^>]*>/gi,"");
}
export function RichTextContent({html,className=""}){return <div className={className} dangerouslySetInnerHTML={{__html:cleanDescription(html)}}/>;}
