'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('zhituMac',{
 call:(op,payload)=>ipcRenderer.invoke('zhitu:call',op,payload),
 listen:fn=>{ipcRenderer.on('zhitu:push',(_,event)=>fn(event))}
});
