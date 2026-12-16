(()=>{
  const config=window.DOBRA_SITE||{};
  const stage=document.querySelector(".hero-stage");
  const viewer=document.querySelector("#chair-viewer");
  const status=document.querySelector("#viewer-status");
  const controls=document.querySelector(".viewer-controls");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setModelReady(ready){
    stage?.classList.toggle("model-ready",ready);
    if(controls)controls.hidden=!ready;
    if(status)status.textContent=ready
      ?"Arraste para girar. Use os controles para escolher um ângulo."
      :"O modelo não carregou. A foto da peça continua disponível.";
  }
  if(viewer){
    viewer.addEventListener("load",()=>setModelReady(true));
    viewer.addEventListener("error",()=>setModelReady(false));
    if(config.modelPath)viewer.setAttribute("src",config.modelPath);
    else setModelReady(false);
  }
  document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>{
    if(!viewer)return;
    viewer.cameraOrbit=button.dataset.view;
    document.querySelectorAll("[data-view]").forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
  }));

  const journey=document.querySelector(".hero");
  const chapters=[...document.querySelectorAll("[data-chapter]")];
  if(journey&&chapters.length&&!reduced){
    let frame=0;
    let activeChapter=-1;
    const updateJourney=()=>{
      frame=0;
      const travel=Math.max(1,journey.offsetHeight-window.innerHeight);
      const progress=Math.min(1,Math.max(0,-journey.getBoundingClientRect().top/travel));
      const maxOffset=Math.min(150,window.innerHeight*.15);
      journey.style.setProperty("--chair-scroll-y",`${Math.round(maxOffset*progress)}px`);
      journey.style.setProperty("--journey-progress",String(progress));
      const nextChapter=Math.min(chapters.length-1,Math.floor(progress*chapters.length));
      if(nextChapter!==activeChapter){
        activeChapter=nextChapter;
        chapters.forEach((chapter,index)=>{
          const active=index===activeChapter;
          chapter.classList.toggle("is-active",active);
          chapter.setAttribute("aria-hidden",String(!active));
          chapter.inert=!active;
        });
      }
    };
    const requestJourneyUpdate=()=>{
      if(frame)return;
      frame=requestAnimationFrame(updateJourney);
    };
    window.addEventListener("scroll",requestJourneyUpdate,{passive:true});
    window.addEventListener("resize",requestJourneyUpdate,{passive:true});
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)requestJourneyUpdate();});
    updateJourney();
  }

  const menuButton=document.querySelector(".menu-toggle");
  const menu=document.querySelector("#main-nav");
  menuButton?.addEventListener("click",()=>{
    const open=menuButton.getAttribute("aria-expanded")==="true";
    menuButton.setAttribute("aria-expanded",String(!open));
    menuButton.setAttribute("aria-label",open?"Abrir menu":"Fechar menu");
    menu?.classList.toggle("is-open",!open);
  });
  menu?.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
    menuButton?.setAttribute("aria-expanded","false");
    menuButton?.setAttribute("aria-label","Abrir menu");
    menu?.classList.remove("is-open");
  }));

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

  if(!reduced&&"IntersectionObserver"in window){
    const observer=new IntersectionObserver((entries,current)=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add("is-visible");current.unobserve(entry.target);}
    }),{threshold:.12,rootMargin:"0px 0px -28px"});
    document.querySelectorAll(".reveal").forEach(element=>observer.observe(element));
  }else document.querySelectorAll(".reveal").forEach(element=>element.classList.add("is-visible"));
})();
