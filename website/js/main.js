(()=>{
  const config=window.DOBRA_SITE||{};
  const root=document.documentElement;
  const track=document.querySelector("[data-experience-track]");
  const stage=document.querySelector(".hero-stage");
  const viewer=document.querySelector("#chair-viewer");
  const lampViewer=document.querySelector("#lamp-viewer");
  const status=document.querySelector("#viewer-status");
  const chapters=[...document.querySelectorAll("[data-chapter]")];
  const progressbar=document.querySelector(".experience-progress");
  const motionPreference=matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0;
  let activeChapter=-1;
  let shownDegree=-1;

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
