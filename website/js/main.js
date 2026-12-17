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
  const lampGateway=document.querySelector("#lamp-gateway");
  const lampGatewayViewer=document.querySelector("#lamp-gateway-viewer");
  const lampGatewayHit=document.querySelector("#lamp-gateway-hit");
  const lampGatewayStatus=document.querySelector("#lamp-gateway-status");
  const lampGatewaySentinel=document.querySelector("#lamp-gateway-sentinel");
  const lampStoryTrack=document.querySelector("[data-lamp-story-track]");
  const lampStoryViewer=document.querySelector("#lamp-story-viewer");
  const lampStoryToggle=document.querySelector("#lamp-story-light-toggle");
  const lampStoryChapters=[...document.querySelectorAll("[data-lamp-chapter]")];
  const lampStoryProgress=document.querySelector(".lamp-story-progress");
  const main=document.querySelector("#conteudo");
  const siteHeader=document.querySelector(".site-header");
  const skipLink=document.querySelector(".skip-link");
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
  let gatewayPointer=null;
  let gatewayClickSuppressed=false;
  let gatewayRotation={pitch:0,yaw:0};
  let lampStoryUnlocked=false;
  let lampStoryEntering=false;
  let lampStoryTarget=0;
  let activeLampChapter=-1;
  let shownLampProgress=-1;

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

  function setGatewayActive(active){
    if(!lampGateway||lampStoryUnlocked)return;
    const visible=Boolean(active);
    root.classList.toggle("lamp-gateway-active",visible);
    document.body.classList.toggle("lamp-gateway-active",visible);
    lampGateway.classList.toggle("is-active",visible);
    lampGateway.setAttribute("aria-hidden",String(!visible));
    lampGateway.inert=!visible;
    if(main)main.inert=visible;
    if(siteHeader)siteHeader.inert=visible;
    if(skipLink)skipLink.inert=visible;
    themeColor?.setAttribute("content",visible?"#080a0e":"#e7e4dc");
    if(visible)lampGatewayHit?.focus({preventScroll:true});
  }

  function setLampStoryLight(on){
    if(!lampStoryTrack)return;
    const isLit=Boolean(on);
    lampStoryTrack.classList.toggle("is-lit",isLit);
    root.classList.toggle("lamp-story-dark",!isLit);
    lampStoryToggle?.setAttribute("aria-pressed",String(isLit));
    lampStoryToggle?.setAttribute("aria-label",isLit?"Apagar a luz do abajur":"Acender a luz do abajur");
    if(lampStoryToggle)lampStoryToggle.innerHTML=isLit
      ?'Apagar luz <span aria-hidden="true">↘</span>'
      :'Acender luz <span aria-hidden="true">↗</span>';
    themeColor?.setAttribute("content",isLit?"#e7e4dc":"#080a0e");
  }

  function finishLampEntrance(){
    if(!lampStoryEntering)return;
    let attempts=0;
    const waitForArrival=()=>{
      if(!lampStoryEntering)return;
      attempts+=1;
      if(motionPreference.matches||Math.abs(window.scrollY-lampStoryTarget)<24||attempts>180){
        lampGateway?.classList.add("is-exiting");
        lampGateway?.setAttribute("aria-hidden","true");
        if(lampGateway)lampGateway.inert=true;
        window.setTimeout(()=>{
          if(!lampStoryEntering)return;
          lampStoryEntering=false;
          if(lampGateway){
            lampGateway.classList.remove("is-active","is-lit","is-entering","is-exiting");
            lampGateway.setAttribute("aria-hidden","true");
            lampGateway.inert=true;
          }
          lampGatewayViewer?.removeAttribute("src");
          root.classList.remove("lamp-gateway-active");
          document.body.classList.remove("lamp-gateway-active");
          lampStoryTrack?.querySelector(".lamp-story-chapter h2")?.focus({preventScroll:true});
        },750);
        return;
      }
      requestAnimationFrame(waitForArrival);
    };
    requestAnimationFrame(waitForArrival);
  }

  function enterLampStory(){
    if(lampStoryUnlocked||!lampStoryTrack)return;
    lampStoryUnlocked=true;
    lampStoryEntering=true;
    lampStoryTrack.hidden=false;
    lampStoryTrack.setAttribute("aria-hidden","false");
    lampStoryTrack.inert=false;
    lampStoryTrack.classList.add("is-open");
    root.classList.add("lamp-story-open");
    document.body.classList.remove("lamp-gateway-active");
    if(siteHeader)siteHeader.inert=false;
    if(main)main.inert=false;
    if(skipLink)skipLink.inert=false;
    lampGateway?.classList.add("is-lit","is-entering");
    if(lampGatewayStatus)lampGatewayStatus.textContent="A luz acendeu. A apresentação do abajur está abrindo.";
    setLampStoryLight(true);
    activeLampChapter=-1;
    if(motionPreference.matches){
      lampStoryChapters.forEach(chapter=>{
        chapter.classList.add("is-active");
        chapter.setAttribute("aria-hidden","false");
        chapter.inert=false;
      });
    }
    requestAnimationFrame(()=>{
      lampStoryTarget=lampStoryTrack.getBoundingClientRect().top+window.scrollY;
      window.scrollTo({top:lampStoryTarget,behavior:motionPreference.matches?"auto":"smooth"});
      requestJourneyUpdate();
      finishLampEntrance();
    });
  }

  function rotateGatewayLamp(yaw,pitch){
    gatewayRotation.yaw=yaw;
    gatewayRotation.pitch=pitch;
    if(lampGatewayViewer?.model){
      const theta=((32+yaw)%360+360)%360;
      const phi=Math.min(165,Math.max(15,78+pitch));
      lampGatewayViewer.setAttribute("camera-orbit",`${theta}deg ${phi}deg 112%`);
    }
  }

  lampGatewayHit?.addEventListener("pointerdown",event=>{
    if(event.button!==0)return;
    gatewayPointer={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,moved:false,rotation:{...gatewayRotation}};
    lampGatewayHit.setPointerCapture(event.pointerId);
  });
  lampGatewayHit?.addEventListener("pointermove",event=>{
    if(!gatewayPointer||event.pointerId!==gatewayPointer.pointerId)return;
    const dx=event.clientX-gatewayPointer.startX;
    const dy=event.clientY-gatewayPointer.startY;
    if(Math.hypot(dx,dy)>5)gatewayPointer.moved=true;
    if(gatewayPointer.moved)rotateGatewayLamp(gatewayPointer.rotation.yaw+dx*.7,gatewayPointer.rotation.pitch+dy*.7);
  });
  function endGatewayPointer(event){
    if(!gatewayPointer||event.pointerId!==gatewayPointer.pointerId)return;
    const moved=gatewayPointer.moved;
    gatewayPointer=null;
    if(moved){
      gatewayClickSuppressed=true;
      requestAnimationFrame(()=>{gatewayClickSuppressed=false;});
    }
  }
  lampGatewayHit?.addEventListener("pointerup",endGatewayPointer);
  lampGatewayHit?.addEventListener("pointercancel",endGatewayPointer);
  lampGatewayHit?.addEventListener("click",()=>{
    if(gatewayClickSuppressed){gatewayClickSuppressed=false;return;}
    enterLampStory();
  });
  lampGatewayHit?.addEventListener("keydown",event=>{
    if(event.key==="Enter"||event.key===" "||event.key==="Spacebar"){
      event.preventDefault();
      enterLampStory();
      return;
    }
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key))return;
    event.preventDefault();
    const step=event.shiftKey?45:15;
    let {yaw,pitch}=gatewayRotation;
    if(event.key==="ArrowLeft")yaw-=step;
    if(event.key==="ArrowRight")yaw+=step;
    if(event.key==="ArrowUp")pitch-=step;
    if(event.key==="ArrowDown")pitch+=step;
    rotateGatewayLamp(yaw,pitch);
  });
  lampGateway?.addEventListener("keydown",event=>{
    if(event.key!=="Tab"||!lampGateway.classList.contains("is-active")||lampGateway.classList.contains("is-entering"))return;
    event.preventDefault();
    lampGatewayHit?.focus();
  });
  lampStoryToggle?.addEventListener("click",()=>setLampStoryLight(!lampStoryTrack?.classList.contains("is-lit")));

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

  function setLampChapter(index){
    if(index===activeLampChapter)return;
    activeLampChapter=index;
    lampStoryChapters.forEach((chapter,chapterIndex)=>{
      const active=chapterIndex===index;
      chapter.classList.toggle("is-active",active);
      chapter.setAttribute("aria-hidden",String(!active));
      chapter.inert=!active;
    });
  }

  function updateLampStory(){
    if(!lampStoryUnlocked||!lampStoryTrack||motionPreference.matches)return;
    const travel=Math.max(1,lampStoryTrack.offsetHeight-window.innerHeight);
    const progress=Math.min(1,Math.max(0,-lampStoryTrack.getBoundingClientRect().top/travel));
    const percent=Math.round(progress*100);
    const chapterIndex=Math.min(lampStoryChapters.length-1,Math.floor(progress*lampStoryChapters.length));
    root.style.setProperty("--lamp-story-progress",String(progress));
    setLampChapter(chapterIndex);
    if(percent!==shownLampProgress){
      shownLampProgress=percent;
      lampStoryProgress?.setAttribute("aria-valuenow",String(percent));
    }
    if(lampStoryViewer?.model){
      const theta=Math.round((32+progress*360)*10)/10;
      lampStoryViewer.setAttribute("camera-orbit",`${theta}deg 78deg 112%`);
    }
  }

  function updateJourney(){
    frame=0;
    if(!motionPreference.matches&&track){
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
    updateLampStory();
  }

  function requestJourneyUpdate(){
    if(frame)return;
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
      if(lampStoryUnlocked){
        activeLampChapter=-1;
        lampStoryChapters.forEach(chapter=>{
          chapter.classList.add("is-active");
          chapter.setAttribute("aria-hidden","false");
          chapter.inert=false;
        });
        lampStoryProgress?.setAttribute("aria-valuenow","0");
      }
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

  if(lampGatewayViewer){
    lampGatewayViewer.addEventListener("load",()=>{
      lampGateway?.classList.add("is-model-ready");
      rotateGatewayLamp(gatewayRotation.yaw,gatewayRotation.pitch);
    });
    lampGatewayViewer.addEventListener("error",()=>{
      lampGateway?.classList.add("is-model-error");
      if(lampGatewayStatus)lampGatewayStatus.textContent="O modelo do abajur não carregou. Recarregue a página para tentar novamente.";
    });
    if(lampGatewayViewer.model)lampGateway?.classList.add("is-model-ready");
  }

  if(lampStoryViewer){
    lampStoryViewer.addEventListener("load",()=>{
      lampStoryTrack?.classList.add("is-model-ready");
      requestJourneyUpdate();
    });
    lampStoryViewer.addEventListener("error",()=>lampStoryTrack?.classList.add("is-model-error"));
    if(lampStoryViewer.model)lampStoryTrack?.classList.add("is-model-ready");
  }

  if(lampGatewaySentinel){
    if("IntersectionObserver" in window){
      const gatewayObserver=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting))setGatewayActive(true);
      },{threshold:0});
      gatewayObserver.observe(lampGatewaySentinel);
    }else{
      const checkGateway=()=>{
        const bounds=lampGatewaySentinel.getBoundingClientRect();
        if(bounds.top<innerHeight&&bounds.bottom>=0)setGatewayActive(true);
      };
      window.addEventListener("scroll",checkGateway,{passive:true});
      checkGateway();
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
  const dialogTitle=document.querySelector("#dialog-title");
  const dialogMessage=document.querySelector("#dialog-message");
  document.querySelectorAll("[data-contact]").forEach(button=>button.addEventListener("click",()=>{
    const product=button.dataset.product==="abajur"?"abajur":"Poltrona Cobalto 01";
    const phone=String(config.whatsappNumber||"").replace(/\D/g,"");
    if(phone.length>=10){
      const defaultMessage=product==="abajur"?"Olá! Quero saber mais sobre o abajur de piso.":"Olá! Quero saber mais sobre a Poltrona Cobalto 01.";
      const message=encodeURIComponent(config.whatsappMessage||defaultMessage);
      window.open("https://wa.me/"+phone+"?text="+message,"_blank","noopener,noreferrer");
      return;
    }
    if(dialogTitle)dialogTitle.textContent=product==="abajur"?"Vamos falar sobre o abajur?":"Vamos falar sobre o azul?";
    if(dialogMessage)dialogMessage.textContent=product==="abajur"
      ?"O WhatsApp ainda não foi conectado. Quando o número da marca estiver definido, este botão abre a conversa sobre o abajur."
      :"O WhatsApp ainda não foi conectado. Quando o número da marca estiver definido, este botão abre a conversa diretamente.";
    dialog?.showModal();
  }));
  document.querySelector("[data-dialog-close]")?.addEventListener("click",()=>dialog?.close());
})();
