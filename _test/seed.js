const fs = require('fs');
const now = Date.now();
const usage = { inputTokens: 20, outputTokens: 90, cacheReadTokens: 0, thinkingTokens: 12 };
function helper(blocks, extra={}) { return Object.assign({ id: '', role: 'assistant', parentId: '', selectedChildId: '', createdAt: now, content: '', files: [], model: 'deepseek-flash', thinkingEnabled: true, searchEnabled: true, latestReminder: '', prefix: true, status: 'done', blocks, stopReason: 'end_turn', errorKind: '', errorMessage: '', errorStatus: 0, usage, requestStartedAt: now }, extra); }
const sid='s_demo_1';
const u1='m_u1', a1='m_a1', u2='m_u2', a2='m_a2';
const searchResults=[{title:'DeepSeek V4.1 正式发布',url:'https://api-docs.deepseek.com/news/news261113/',snippet:'DeepSeek V4.1 带来更强的推理能力与工具调用。',siteName:'DeepSeek',siteIcon:'',pageAge:'2026-11-13T00:00:00Z',imageUrl:''},{title:'Release notes',url:'https://api-docs.deepseek.com/updates',snippet:'更新日志',siteName:'DeepSeek Docs',siteIcon:'',pageAge:'2026-11-13T00:00:00Z',imageUrl:''}];
const a1blocks=[
 {type:'thinking',thinking:'用户想了解 V4.1 的更新。我需要先搜索最新公告，再整理要点。',signature:'sig',startedAt:now-9000,endedAt:now-3000},
 {type:'server_tool_use',id:'tool_1',name:'deepseek_web_search',action:'search',kind:'search',queries:['DeepSeek V4.1 更新','DeepSeek V4.1 release notes'],url:'',pattern:''},
 {type:'web_search_tool_result',toolUseId:'tool_1',kind:'search',results:searchResults,errorCode:''},
 {type:'text',text:'## DeepSeek V4.1 主要更新\n\n根据官方发布说明，V4.1 在以下方面有提升：\n\n- 推理与工具调用能力更强\n- 深度思考搜索更稳定\n- 文件解析与多轮上下文体验优化\n\n引用来源：[官方公告](https://api-docs.deepseek.com/news/news261113/)。\n\n### 示例代码\n\n```typescript\nconst answer = await deepseek.chat({\n  model: \'deepseek-flash\',\n  messages: [{ role: \'user\', content: \'Hello\' }]\n})\n```\n\n### 公式与表格\n\n质能方程 $E = mc^2$ 是相对论的重要结论。\n\n| 能力 | 状态 |\n| --- | --- |\n| 流式输出 | 支持 |\n| 联网搜索 | 支持 |\n| 文件输入 | 支持 |\n\n```mermaid\ngraph LR\n  A[用户] --> B[DeepSeek API]\n  B --> C[流式回复]\n```\n\n> 以上内容来自公开资料，仅供参考。\n\n希望这些信息对你有帮助！',citations:[{url:'https://api-docs.deepseek.com/news/news261113/',title:'DeepSeek V4.1 正式发布',citedText:''}]}];
const sessions=[{id:sid,title:'DeepSeek V4.1 有什么更新？',createdAt:now-60000,updatedAt:now,rootMessageId:u1,messages:[
 {id:u1,role:'user',parentId:'',selectedChildId:a1,createdAt:now-60000,content:'DeepSeek V4.1 有什么更新？',files:[],model:'',thinkingEnabled:false,searchEnabled:false,latestReminder:'',prefix:false,status:'done',blocks:[],stopReason:'',errorKind:'',errorMessage:'',errorStatus:0,usage:{inputTokens:0,outputTokens:0,cacheReadTokens:0,thinkingTokens:0},requestStartedAt:0},
 helper(a1blocks,{id:a1,parentId:u1,selectedChildId:u2,createdAt:now-50000,thinkingEnabled:true,searchEnabled:true,status:'done',usage,requestStartedAt:now-52000,latestReminder:'2026-11-21,星期五,CN,HarmonyOS,中文'}),
 {id:u2,role:'user',parentId:a1,selectedChildId:a2,createdAt:now-30000,content:'再给我一个快速排序的示例。',files:[],model:'',thinkingEnabled:false,searchEnabled:false,latestReminder:'',prefix:false,status:'done',blocks:[],stopReason:'',errorKind:'',errorMessage:'',errorStatus:0,usage:{inputTokens:0,outputTokens:0,cacheReadTokens:0,thinkingTokens:0},requestStartedAt:0},
 helper([{type:'text',text:'下面是一个用 TypeScript 实现的快速排序：\n\n```typescript\nfunction quickSort(arr: number[]): number[] {\n  if (arr.length <= 1) return arr\n  const pivot = arr[0]\n  const left = arr.slice(1).filter(x => x < pivot)\n  const right = arr.slice(1).filter(x => x >= pivot)\n  return [...quickSort(left), pivot, ...quickSort(right)]\n}\n```\n\n平均时间复杂度为 $O(n \\log n)$，最坏情况为 $O(n^2)$。',citations:[]}],{id:a2,parentId:u2,createdAt:now-25000,status:'done',usage,requestStartedAt:now-26000,latestReminder:'2026-11-21,星期五,CN,HarmonyOS,中文'})
]}];
fs.writeFileSync('C:/Users/User/Desktop/DeepSeek API/_test/chats.json', JSON.stringify({version:1,sessions},null,2));
console.log('written', fs.statSync('C:/Users/User/Desktop/DeepSeek API/_test/chats.json').size);
