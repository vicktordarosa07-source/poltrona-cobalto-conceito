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
  const lampInstructions=document.querySelector("#lamp-instructions");
  const status=document.querySelector("#viewer-status");
  const chapters=[...document.querySelectorAll("[data-chapter]")];
  const progressbar=document.querySelector(".experience-progress");
  const motionPreference=matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0;
  let activeChapter=-1;
  let shownDegree=-1;
  let lampMode="move";
  let lampDrag=null;
  let lampRotation={roll:0,pitch:0,yaw:0};

  function orbitForViewport(reduced){
    const distance=matchMedia("(max-width:720px)").matches?"152%":"112%";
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
    const halfWidth=Math.min(center.width/2,bounds.width/2);
    const halfHeight=Math.min(center.height/2,bounds.height/2);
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
    lampDrag={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,startCenterX:center.x,startCenterY:center.y,rotation:{...lampRotation}};
    lampHitTarget.setPointerCapture(event.pointerId);
  }

  function moveLampDrag(event){
    if(!lampDrag||event.pointerId!==lampDrag.pointerId)return;
    event.preventDefault();
    const dx=event.clientX-lampDrag.startX;
    const dy=event.clientY-lampDrag.startY;
    if(lampMode==="move")moveLampTo(lampDrag.startCenterX+dx,lampDrag.startCenterY+dy);
    else{
      lampRotation.yaw=lampDrag.rotation.yaw+dx*.8;
      lampRotation.pitch=lampDrag.rotation.pitch+dy*.8;
      updateLampOrientation();
    }
  }

  function endLampDrag(event){
    if(!lampDrag||event.pointerId!==lampDrag.pointerId)return;
    lampDrag=null;
    stage?.classList.remove("lamp-dragging");
  }

  lampHitTarget?.addEventListener("pointerdown",startLampDrag);
  lampHitTarget?.addEventListener("pointermove",moveLampDrag);
  lampHitTarget?.addEventListener("pointerup",endLampDrag);
  lampHitTarget?.addEventListener("pointercancel",endLampDrag);
  lampHitTarget?.addEventListener("click",()=>stage?.classList.add("lamp-selected"));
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
    lampViewer.addEventListener("load",()=>{
      for(const material of lampViewer.model?.materials||[]){
        const finish=material.pbrMetallicRoughness;
        finish.setBaseColorFactor("#c7b184");
        finish.setMetallicFactor(.34);
        finish.setRoughnessFactor(.38);
      }
      stage?.classList.add("lamp-ready");
    });
    lampViewer.addEventListener("error",()=>stage?.classList.remove("lamp-ready"));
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
