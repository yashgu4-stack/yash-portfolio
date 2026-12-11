let pending
export function getYouTube(){
 if(window.YT?.Player)return Promise.resolve(window.YT)
 if(pending)return pending
 pending=new Promise((resolve,reject)=>{
  const old=window.onYouTubeIframeAPIReady
  const script=document.createElement('script')
  let timer
  const clean=()=>{clearTimeout(timer);if(window.onYouTubeIframeAPIReady===ready)window.onYouTubeIframeAPIReady=old}
  function ready(){clean();try{old?.()}finally{window.YT?.Player?resolve(window.YT):reject(Error('Player API unavailable.'))}}
  function fail(){clean();script.remove();reject(Error('Could not load YouTube. Check your connection and retry.'))}
  window.onYouTubeIframeAPIReady=ready
  script.src='https://www.youtube.com/iframe_api'
  script.async=true
  script.onerror=fail
  timer=setTimeout(fail,14000)
  document.head.append(script)
 }).catch(e=>{pending=undefined;throw e})
 return pending
}
export const playerError=code=>({
 2:'The video URL or ID is invalid.',
 5:'This browser could not play the video.',
 100:'This video is private, missing, or removed.',
 101:'The owner has disabled playback on other sites.',
 150:'The owner has disabled playback on other sites.',
 153:'YouTube did not receive the required site referrer.'
})[code]||'This video could not be loaded.'
