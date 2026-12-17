(()=>{
  const config=window.DOBRA_SITE||{};
  const root=document.documentElement;
  const track=document.querySelector("[data-experience-track]");
  const stage=document.querySelector(".hero-stage");
  const viewer=document.querySelector("#chair-viewer");
  const lampViewer=document.querySelector("#lamp-viewer");
  const lampObject=document.querySelector("#lamp-object");
  const lampHitTarget=document.querySelector("#lamp-hit-target");
  const lampModeButtons=[...document.querySelectorAll("[data-lamp-mode]")];
  const lampReset=document.querySelector("[data-lamp-reset]");
  const lampLightToggle=document.querySelector("[data-lamp-toggle]");
  const lampInstructions=document.querySelector("#lamp-instructions");
  const lampLightStatus=document.querySelector("#lamp-light-status");
  const lampEpilogue=document.querySelector("#abajur");
  const lampEpilogueViewer=document.querySelector("#lamp-epilogue-viewer");
  const lampEpilogueHit=document.querySelector("#lamp-epilogue-hit");
  const lampEpiloguePrompt=document.querySelector("#lamp-epilogue-prompt");
  const lampEpilogueStory=document.querySelector("#lamp-epilogue-story");
  const lampEpilogueStatus=document.querySelector("#lamp-epilogue-status");
  const themeColor=document.querySelector('meta[name="theme-color"]');
  const status=document.querySelector("#viewer-status");
  const chapters=[...document.querySelectorAll("[data-chapter]")];
  const progressbar=document.querySelector(".experience-progress");
  const motionPreference=matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0;
  let activeChapter=-1;
  let shownDegree=-1;
  let lampMode="move";
  let lampDrag=null;
  let lampClickSuppressed=false;
  let lampLightOn=false;
  let lampRotation={roll:0,pitch:0,yaw:0};
  let epiloguePointer=null;
  let epilogueClickSuppressed=false;
  let epilogueRotation={pitch:0,yaw:0};

  function orbitForViewport(reduced){
    const distance=matchMedia("(max-width:720px)").matches?"164%":"112%";
    return reduced?`180deg 72deg ${distance}`:`calc(180deg + env(window-scroll-y) * 360deg) 72deg ${distance}`;
  }

  function setModelReady(ready){
    stage?.classList.toggle("model-ready",ready);
    if(status)status.textContent=ready
      ?"O ângulo acompanha o scroll. Arraste o modelo para explorar."
      :"O modelo 3D não carregou. A foto da poltrona continua disponível.";
  }

  function setLampMode(mode){
    lampMode=mode;
    lampModeButtons.forEach(button=>{
      const active=button.dataset.lampMode===mode;
      button.classList.toggle("is-active",active);
      button.setAttribute("aria-pressed",String(active));
    });
    if(lampInstructions)lampInstructions.textContent=mode==="move"
      ?"Modo Mover: arraste o abajur. Use as setas para reposicioná-lo; Shift move em passos maiores."
      :"Modo Girar: arraste na horizontal para girar 360° e na vertical para incliná-lo, inclusive de ponta-cabeça. As setas giram em passos; Shift aumenta o passo.";
  }

  function setLampLight(on){
    lampLightOn=Boolean(on);
    stage?.classList.toggle("lamp-light-on",lampLightOn);
    lampHitTarget?.setAttribute("aria-pressed",String(lampLightOn));
    lampLightToggle?.classList.toggle("is-active",lampLightOn);
    lampLightToggle?.setAttribute("aria-pressed",String(lampLightOn));
    lampLightToggle?.setAttribute("aria-label",`${lampLightOn?"Apagar":"Ligar"} a luz do abajur`);
    lampLightToggle?.setAttribute("title",lampLightOn?"Apagar a luz":"Acender a luz");
    if(lampLightStatus)lampLightStatus.textContent=lampLightOn
      ?"Luz acesa. Um brilho quente acompanha o abajur e alcança a cena."
      :"Luz apagada.";
  }

  function syncEpilogueTheme(){
    const epilogueLit=lampEpilogue?.classList.contains("is-lit")||false;
    root.classList.toggle("lamp-epilogue-lit",epilogueLit);
    const epilogueDark=root.classList.contains("lamp-epilogue-visible")&&!epilogueLit;
    themeColor?.setAttribute("content",epilogueDark?"#080a0e":"#e7e4dc");
  }

  function setEpilogueLight(on){
    if(!lampEpilogue)return;
    const isLit=Boolean(on);
    const wasRevealed=lampEpilogue.classList.contains("is-revealed");
    lampEpilogue.classList.toggle("is-lit",isLit);
    lampEpilogue.classList.add("is-revealed");
    lampEpilogue.setAttribute("aria-labelledby","lamp-epilogue-title");
    lampEpiloguePrompt?.setAttribute("aria-hidden","true");
    if(lampEpiloguePrompt)lampEpiloguePrompt.inert=true;
    lampEpilogueStory?.setAttribute("aria-hidden","false");
    if(lampEpilogueStory)lampEpilogueStory.inert=false;
    lampEpilogueHit?.setAttribute("aria-pressed",String(isLit));
    lampEpilogueHit?.setAttribute("aria-label",isLit
      ?"Apagar a luz do abajur"
      :"Acender a luz do abajur; a história do abajur continua aberta");
    lampEpilogueHit?.setAttribute("title",isLit?"Apagar a luz do abajur":"Acender a luz do abajur");
    if(lampEpilogueStatus)lampEpilogueStatus.textContent=isLit
      ?"Abajur aceso. A luz revelou a seção dedicada à sua forma."
      :wasRevealed
        ?"Abajur apagado. A história continua aberta; clique para reacender."
        :"Fim da história da poltrona. O abajur está apagado.";
    syncEpilogueTheme();
  }

  function rotateEpilogueLamp(yaw,pitch){
    epilogueRotation.yaw=yaw;
    epilogueRotation.pitch=pitch;
    if(lampEpilogueViewer)lampEpilogueViewer.orientation=`0deg ${pitch}deg ${yaw}deg`;
  }

  lampEpilogueHit?.addEventListener("pointerdown",event=>{
    if(event.button!==0)return;
    epiloguePointer={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,lastX:event.clientX,lastY:event.clientY,moved:false,rotation:{...epilogueRotation}};
    lampEpilogueHit.setPointerCapture(event.pointerId);
  });
  lampEpilogueHit?.addEventListener("pointermove",event=>{
    if(!epiloguePointer||event.pointerId!==epiloguePointer.pointerId)return;
    const dx=event.clientX-epiloguePointer.startX;
    const dy=event.clientY-epiloguePointer.startY;
    if(Math.hypot(dx,dy)>5)epiloguePointer.moved=true;
    epiloguePointer.lastX=event.clientX;
    epiloguePointer.lastY=event.clientY;
    if(epiloguePointer.moved)rotateEpilogueLamp(epiloguePointer.rotation.yaw+dx*.7,epiloguePointer.rotation.pitch+dy*.7);
  });
  function endEpiloguePointer(event){
    if(!epiloguePointer||event.pointerId!==epiloguePointer.pointerId)return;
    const moved=epiloguePointer.moved;
    epiloguePointer=null;
    if(moved){
      epilogueClickSuppressed=true;
      requestAnimationFrame(()=>{epilogueClickSuppressed=false;});
    }
  }
  lampEpilogueHit?.addEventListener("pointerup",endEpiloguePointer);
  lampEpilogueHit?.addEventListener("pointercancel",endEpiloguePointer);
  lampEpilogueHit?.addEventListener("click",()=>{
    if(epilogueClickSuppressed){epilogueClickSuppressed=false;return;}
    setEpilogueLight(!lampEpilogue?.classList.contains("is-lit"));
  });
  lampEpilogueHit?.addEventListener("keydown",event=>{
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key))return;
    event.preventDefault();
    const step=event.shiftKey?45:15;
    let {yaw,pitch}=epilogueRotation;
    if(event.key==="ArrowLeft")yaw-=step;
    if(event.key==="ArrowRight")yaw+=step;
    if(event.key==="ArrowUp")pitch-=step;
    if(event.key==="ArrowDown")pitch+=step;
    rotateEpilogueLamp(yaw,pitch);
  });

  function lampCenter(){
    if(!stage||!lampObject)return null;
    const bounds=stage.getBoundingClientRect();
    const box=lampObject.getBoundingClientRect();
    return {x:box.left+box.width/2-bounds.left,y:box.top+box.height/2-bounds.top,width:box.width,height:box.height};
  }

  function moveLampTo(x,y){
    if(!stage)return;
    const bounds=stage.getBoundingClientRect();
    const center=lampCenter();
    if(!center)return;
    const halfWidth=Math.min(center.width*.34,bounds.width/2);
    const halfHeight=Math.min(center.height*.46,bounds.height/2);
    const nextX=Math.min(bounds.width-halfWidth,Math.max(halfWidth,x));
    const nextY=Math.min(bounds.height-halfHeight,Math.max(halfHeight,y));
    stage.style.setProperty("--lamp-x",`${nextX/bounds.width*100}%`);
    stage.style.setProperty("--lamp-y",`${nextY/bounds.height*100}%`);
  }

  function updateLampOrientation(){
    if(!lampViewer)return;
    const angle=value=>`${Math.round(value*10)/10}deg`;
    lampViewer.orientation=`${angle(lampRotation.roll)} ${angle(lampRotation.pitch)} ${angle(lampRotation.yaw)}`;
    if(lampViewer.model)lampViewer.updateFraming();
  }

  function startLampDrag(event){
    if(!lampHitTarget||event.button!==0)return;
    const center=lampCenter();
    if(!center)return;
    event.preventDefault();
    event.stopPropagation();
    stage?.classList.add("lamp-selected","lamp-dragging");
    lampDrag={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,startCenterX:center.x,startCenterY:center.y,rotation:{...lampRotation},moved:false};
    lampHitTarget.setPointerCapture(event.pointerId);
  }

  function moveLampDrag(event){
    if(!lampDrag||event.pointerId!==lampDrag.pointerId)return;
    event.preventDefault();
    const dx=event.clientX-lampDrag.startX;
    const dy=event.clientY-lampDrag.startY;
    if(Math.hypot(dx,dy)>4)lampDrag.moved=true;
    if(!lampDrag.moved)return;
    if(lampMode==="move")moveLampTo(lampDrag.startCenterX+dx,lampDrag.startCenterY+dy);
    else{
      lampRotation.yaw=lampDrag.rotation.yaw+dx*.8;
      lampRotation.pitch=lampDrag.rotation.pitch+dy*.8;
      updateLampOrientation();
    }
  }

  function endLampDrag(event){
    if(!lampDrag||event.pointerId!==lampDrag.pointerId)return;
    const moved=lampDrag.moved;
    lampDrag=null;
    stage?.classList.remove("lamp-dragging");
    if(moved){
      lampClickSuppressed=true;
      requestAnimationFrame(()=>{lampClickSuppressed=false;});
    }
  }

  lampHitTarget?.addEventListener("pointerdown",startLampDrag);
  lampHitTarget?.addEventListener("pointermove",moveLampDrag);
  lampHitTarget?.addEventListener("pointerup",endLampDrag);
  lampHitTarget?.addEventListener("pointercancel",endLampDrag);
  lampHitTarget?.addEventListener("click",()=>{
    if(lampClickSuppressed){lampClickSuppressed=false;return;}
    stage?.classList.add("lamp-selected");
    setLampLight(!lampLightOn);
  });
  lampHitTarget?.addEventListener("keydown",event=>{
    if(event.key==="Escape"){stage?.classList.remove("lamp-selected");return;}
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key))return;
    event.preventDefault();
    if(lampMode==="move"){
      const bounds=stage.getBoundingClientRect();
      const center=lampCenter();
      if(!center)return;
      const step=event.shiftKey?0.08:0.02;
      const dx=event.key==="ArrowLeft"?-1:event.key==="ArrowRight"?1:0;
      const dy=event.key==="ArrowUp"?-1:event.key==="ArrowDown"?1:0;
      moveLampTo(center.x+dx*bounds.width*step,center.y+dy*bounds.height*step);
    }else{
      const step=event.shiftKey?45:15;
      if(event.key==="ArrowLeft")lampRotation.yaw-=step;
      if(event.key==="ArrowRight")lampRotation.yaw+=step;
      if(event.key==="ArrowUp")lampRotation.pitch-=step;
      if(event.key==="ArrowDown")lampRotation.pitch+=step;
      updateLampOrientation();
    }
  });

  lampModeButtons.forEach(button=>button.addEventListener("click",()=>setLampMode(button.dataset.lampMode)));
  lampLightToggle?.addEventListener("click",()=>setLampLight(!lampLightOn));
  lampReset?.addEventListener("click",()=>{
    stage?.style.removeProperty("--lamp-x");
    stage?.style.removeProperty("--lamp-y");
    lampRotation={roll:0,pitch:0,yaw:0};
    updateLampOrientation();
    setLampMode("move");
    stage?.classList.remove("lamp-selected","lamp-dragging");
  });

  function setChapter(index){
    if(index===activeChapter)return;
    activeChapter=index;
    chapters.forEach((chapter,chapterIndex)=>{
      const active=chapterIndex===index;
      chapter.classList.toggle("is-active",active);
      chapter.setAttribute("aria-hidden",String(!active));
      chapter.inert=!active;
    });
  }

  function updateJourney(){
    frame=0;
    if(!track||motionPreference.matches)return;
    const travel=Math.max(1,track.offsetHeight-window.innerHeight);
    const progress=Math.min(1,Math.max(0,-track.getBoundingClientRect().top/travel));
    const degree=Math.round(progress*360);
    root.style.setProperty("--story-progress",String(progress));
    setChapter(Math.min(chapters.length-1,Math.floor(progress*chapters.length)));
    if(degree!==shownDegree){
      shownDegree=degree;
      progressbar?.setAttribute("aria-valuenow",String(degree));
      progressbar?.setAttribute("aria-valuetext",`${degree} graus de 360`);
    }
  }

  function requestJourneyUpdate(){
    if(frame||motionPreference.matches)return;
    frame=requestAnimationFrame(updateJourney);
  }

  function applyMotionMode(){
    const reduced=motionPreference.matches;
    root.classList.toggle("has-scroll-story",!reduced);
    if(viewer){
      viewer.setAttribute("camera-orbit",orbitForViewport(reduced));
    }
    if(reduced){
      activeChapter=-1;
      chapters.forEach(chapter=>{
        chapter.classList.remove("is-active");
        chapter.setAttribute("aria-hidden","false");
        chapter.inert=false;
      });
      chapters[0]?.classList.add("is-active");
      progressbar?.setAttribute("aria-valuenow","0");
      progressbar?.setAttribute("aria-valuetext","Giro estático por preferência de movimento reduzido");
      root.style.setProperty("--story-progress","0");
      return;
    }
    activeChapter=-1;
    shownDegree=-1;
    updateJourney();
  }

  if(viewer){
    viewer.addEventListener("load",()=>setModelReady(true));
    viewer.addEventListener("error",()=>setModelReady(false));
    if(config.modelPath)viewer.setAttribute("src",config.modelPath);
    else setModelReady(false);
  }

  if(lampViewer){
    const setLampReady=ready=>{
      if(!ready){
        stage?.classList.remove("lamp-ready");
        stage?.classList.add("lamp-fallback");
        return;
      }
      for(const material of lampViewer.model?.materials||[]){
        const finish=material.pbrMetallicRoughness;
        if(finish?.baseColorTexture){
          finish.setBaseColorFactor("#ffffff");
        }else if(finish){
          finish.setBaseColorFactor("#c3ad82");
          finish.setMetallicFactor(.48);
          finish.setRoughnessFactor(.32);
        }
      }
      stage?.classList.remove("lamp-fallback");
      stage?.classList.add("lamp-ready");
    };
    lampViewer.addEventListener("load",()=>setLampReady(true));
    lampViewer.addEventListener("error",()=>setLampReady(false));
    if(lampViewer.model)setLampReady(true);
  }

  if(lampEpilogue&&lampEpilogueViewer){
    lampEpilogueViewer.addEventListener("load",()=>lampEpilogue.classList.add("is-model-ready"));
    lampEpilogueViewer.addEventListener("error",()=>{
      lampEpilogue.classList.add("is-model-error");
      if(lampEpilogueStatus)lampEpilogueStatus.textContent="O modelo do abajur não carregou. Recarregue a página para tentar novamente.";
    });
    if(lampEpilogueViewer.model)lampEpilogue.classList.add("is-model-ready");
    if("IntersectionObserver" in window){
      const epilogueObserver=new IntersectionObserver(entries=>{
        const visible=entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>=.3);
        root.classList.toggle("lamp-epilogue-visible",visible);
        syncEpilogueTheme();
      },{threshold:[0,.3,.6]});
      epilogueObserver.observe(lampEpilogue);
    }else{
      const updateEpilogueVisibility=()=>{
        const bounds=lampEpilogue.getBoundingClientRect();
        const visible=bounds.top<innerHeight*.7&&bounds.bottom>innerHeight*.3;
        root.classList.toggle("lamp-epilogue-visible",visible);
        syncEpilogueTheme();
      };
      window.addEventListener("scroll",updateEpilogueVisibility,{passive:true});
      updateEpilogueVisibility();
    }
  }

  applyMotionMode();
  motionPreference.addEventListener?.("change",applyMotionMode);
  window.addEventListener("scroll",requestJourneyUpdate,{passive:true});
  window.addEventListener("resize",()=>{
    viewer?.setAttribute("camera-orbit",orbitForViewport(motionPreference.matches));
    const lamp=lampCenter();
    if(lamp)moveLampTo(lamp.x,lamp.y);
    requestJourneyUpdate();
  },{passive:true});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)requestJourneyUpdate();});

  const dialog=document.querySelector("#contact-dialog");
  document.querySelectorAll("[data-contact]").forEach(button=>button.addEventListener("click",()=>{
    const phone=String(config.whatsappNumber||"").replace(/\D/g,"");
    if(phone.length>=10){
      const message=encodeURIComponent(config.whatsappMessage||"Olá! Quero saber mais sobre a Poltrona Cobalto 01.");
      window.open("https://wa.me/"+phone+"?text="+message,"_blank","noopener,noreferrer");
      return;
    }
    dialog?.showModal();
  }));
  document.querySelector("[data-dialog-close]")?.addEventListener("click",()=>dialog?.close());
})();
