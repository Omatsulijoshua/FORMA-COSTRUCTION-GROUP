'use client';

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';

function CraneStructure() {
  return (
    <>
      <div className="mast"><i /></div>
      <div className="jib"><i /></div>
      <div className="crane-stays"><i /><i /></div>
      <div className="crane-counterjib"><i /></div>
      <div className="crane-cab"><i /></div>
      <div className="crane-trolley" />
    </>
  );
}

function TruckWheel({x, z}) {
  return (
    <i className="model-wheel" style={{
      '--wheel-x': `${x}px`,
      '--wheel-z': `${z}px`,
      '--wheel-side': Math.sign(x),
      '--steer': z === 93 ? 1 : 0,
    }}>
      {[1, 2, 3, 4, 5, 6, 7].map(layer => (
        <i key={layer} style={{'--tread-layer': layer}} />
      ))}
    </i>
  );
}

function ArticulatedEngineer({className}) {
  return (
    <div className={`eng-puppet ${className}`} aria-hidden="true">
      <div className="eng-shadow eng-shadow-l" />
      <div className="eng-shadow eng-shadow-r" />
      <div className="eng-body">
        <img className="eng-part eng-leg-l" src="/assets/eng-leg-l.webp" alt="" />
        <img className="eng-part eng-leg-r" src="/assets/eng-leg-r.webp" alt="" />
        <img className="eng-part eng-arm-l" src="/assets/eng-arm-l.webp" alt="" />
        <img className="eng-part eng-arm-r" src="/assets/eng-arm-r.webp" alt="" />
        <img className="eng-part eng-head" src="/assets/eng-head.webp" alt="" />
        <img className="eng-part eng-torso" src="/assets/eng-torso.webp" alt="" />
      </div>
    </div>
  );
}

export default function Home() {
  const root = useRef(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', {cache: 'no-store'})
      .then(res => (res.ok ? res.json() : {user: null}))
      .then(data => {
        if (active) setCurrentUser(data?.user || null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const site = root.current;
    const sections = [...site.querySelectorAll('.wrap')];
    const header = site.querySelector('header');
    const quickNav = header.querySelector('.quick-nav');
    const menu = site.querySelector('[data-chapters-toggle]');
    const nav = site.querySelector('#chapters');
    const labels = [...site.querySelectorAll('.legend span')];
    const loadReadout = site.querySelector('[data-load]');
    const towerStatus = site.querySelector('.tower-status');
    const towerCounterLabel = site.querySelector('.tower-counter-label');
    const towerCounterTotal = site.querySelector('.tower-counter-total');
    const towerReadout = site.querySelector('[data-tower-stage]');
    const floorPicker = site.querySelector('.floor-picker');
    const floorHighlight = site.querySelector('.floor-highlight');
    const floorLabel = site.querySelector('[data-floor-label]');
    const fitReadout = site.querySelector('[data-fit-stage]');
    const fitPct = site.querySelector('[data-fit-pct]');
    const fitStagePills = [...site.querySelectorAll('.fit-stages span')];
    const fitLeadRig = site.querySelector('.fit-lead-rig');
    const fitMidRig = site.querySelector('.fit-mid-rig');
    const fleetStatNodes = [...site.querySelectorAll('[data-fleet-target]')];
    const scaleCountNode = site.querySelector('[data-scale-target]');
    const contactTrigger = site.querySelector('[data-contact-trigger]');
    const contactBrief = site.querySelector('.contact-brief');
    const contactMsg = site.querySelector('.contact-brief-msg');
    const panels = sections.map(section => section.querySelector('.panel'));
    const chapterLinks = [...nav.querySelectorAll('a[href^="#"]')];
    const [dispatch, tower, interior, equipment, fleet, scaleSec, concrete, erection, contact] = [
      'logistics', 'structure', 'fit-out', 'equipment', 'fleet', 'scale', 'concrete', 'erection', 'contact',
    ].map(id => sections.findIndex(section => section.id === id));
    const groundAnchors = [...site.querySelectorAll('.ground-anchor')];
    const tireContacts = [...site.querySelectorAll('.tire-contact')];
    const trailerOpening = site.querySelector('.trailer-opening');
    const trailerPassage = site.querySelector('.trailer-passage');
    const dispatchHistBars = [...site.querySelectorAll('.hist-bar')];
    const dispatchMetricValues = [...site.querySelectorAll('[data-metric-target]')];
    const towerRaisedShot = panels[tower].querySelector('.raised');
    const towerFinishedShot = panels[tower].querySelector('.finished');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointer = matchMedia('(pointer: coarse)');
    const clamp = value => Math.min(1, Math.max(0, value));
    const ease = value => {
      const t = clamp(value);
      return t * t * (3 - 2 * t);
    };
    const TOWER_W = 1920;
    const TOWER_H = 1014;
    let cachedViewportW = innerWidth;
    let stableViewport = innerHeight;
    let docScrollMax = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    let sectionMetrics = [];
    let towerShotW = innerWidth;
    let towerShotH = innerHeight;
    let towerRaisedPosY = .48;
    let towerFinishedPosX = .5;
    let towerFinishedPosY = .48;
    const wasPanelVisible = new Array(sections.length).fill(true);

    function refreshMetrics(force = false) {
      site.classList.toggle('cinematic', !reducedMotion.matches);
      const w = innerWidth;
      const h = innerHeight;
      const mobile = coarsePointer.matches || w <= 820;
      // On mobile, ignore small address-bar height deltas while scrolling vertically to avoid sudden jumps.
      if (force || !sectionMetrics.length || !mobile || Math.abs(w - cachedViewportW) > 2 || Math.abs(h - stableViewport) > 130) {
        cachedViewportW = w;
        stableViewport = h;
      }
      sectionMetrics = sections.map(section => ({top: section.offsetTop, height: section.offsetHeight}));
      docScrollMax = Math.max(1, document.documentElement.scrollHeight - h);
      towerShotW = towerRaisedShot.clientWidth || w;
      towerShotH = towerRaisedShot.clientHeight || h;
      const rawRaisedY = parseFloat(getComputedStyle(towerRaisedShot).objectPosition.split(' ')[1]);
      towerRaisedPosY = Number.isFinite(rawRaisedY) ? rawRaisedY / 100 : .48;
      if (towerFinishedShot) {
        const finParts = getComputedStyle(towerFinishedShot).objectPosition.split(' ').map(v => parseFloat(v) / 100);
        if (Number.isFinite(finParts[0])) towerFinishedPosX = finParts[0];
        if (Number.isFinite(finParts[1])) towerFinishedPosY = finParts[1];
      }
    }
    refreshMetrics(true);
    const frameFloorStops = [
      818, 737, 663, 604, 545, 488, 451, 408, 362, 316, 269, 224, 177, 136,
    ].map(y => (y + 185) / 1131);
    const glazeFloorStops = [
      817, 757, 713, 667, 620, 573, 526, 479, 432, 385, 338, 292, 245, 199, 139,
    ].map(y => (y + 185) / 1131);
    function steppedFloorY(stops, progress, riseShare = .88) {
      const t = clamp(progress);
      if (t <= 0) return 1;
      if (t >= 1) return 0;
      const count = stops.length - 1;
      const scaled = t * count;
      const floor = Math.min(count - 1, Math.floor(scaled));
      const local = scaled - floor;
      // Blend continuous lift with a gentle floor cadence so every deck registers without dead-stop stutter.
      const lift = local * .58 + ease(local / riseShare) * .42;
      const y = stops[floor] + (stops[floor + 1] - stops[floor]) * lift;
      if (floor === count - 1 && local > riseShare) {
        return y * (1 - ease((local - riseShare) / (1 - riseShare)));
      }
      return y;
    }
    function towerClipPercent(imageY) {
      if (imageY <= 0) return 0;
      if (imageY >= 1) return 100;
      const width = towerShotW || innerWidth;
      const height = towerShotH || innerHeight;
      const scale = Math.max(width / TOWER_W, height / TOWER_H);
      const renderedHeight = TOWER_H * scale;
      const top = (height - renderedHeight) * towerRaisedPosY;
      return clamp((top + imageY * renderedHeight) / height) * 100;
    }
    let frame = 0;
    let floorTimer = 0;
    let floorPending = false;
    let floorPickerActive = true;
    let hoveredFloor = 0;
    let lockedFloor = 8;
    let towerZooming = false;
    let skyWindPhase = 0;
    let skyScrollSmoothed = 0;
    let skyInitialized = false;
    let fitAmbientTime = 0;
    let previousScroll = scrollY;
    let renderedScroll = scrollY;
    let previousFrameTime = performance.now();
    const wrap01 = value => ((value % 1) + 1) % 1;
    function poseEngineer(el, stride, inspectPan, armRaise, breath) {
      if (!el) return;
      const liftL = Math.max(0, -stride);
      const plantL = Math.max(0, stride);
      const liftR = Math.max(0, stride);
      const plantR = Math.max(0, -stride);
      el.style.setProperty('--leg-l-y', (-15 * liftL + 2 * plantL).toFixed(2) + 'px');
      el.style.setProperty('--leg-l-sy', (1 - .072 * liftL + .022 * plantL).toFixed(4));
      el.style.setProperty('--leg-l-rot', (stride * 2.6).toFixed(2) + 'deg');
      el.style.setProperty('--leg-r-y', (-15 * liftR + 2 * plantR).toFixed(2) + 'px');
      el.style.setProperty('--leg-r-sy', (1 - .072 * liftR + .022 * plantR).toFixed(4));
      el.style.setProperty('--leg-r-rot', (-stride * 2.6).toFixed(2) + 'deg');
      el.style.setProperty('--arm-l-rot', (-stride * 6.2 - breath * .6).toFixed(2) + 'deg');
      el.style.setProperty('--arm-l-sy', (1 - Math.abs(stride) * .028).toFixed(4));
      el.style.setProperty('--arm-r-rot', (stride * 5.2 - armRaise * 5.5 + breath * .5).toFixed(2) + 'deg');
      el.style.setProperty('--arm-r-sy', (1 - Math.abs(stride) * .024).toFixed(4));
      el.style.setProperty('--torso-x', (stride * 3.2).toFixed(2) + 'px');
      el.style.setProperty('--torso-y', (-7.5 * Math.abs(stride) + breath * 1.4).toFixed(2) + 'px');
      el.style.setProperty('--torso-rot', (-stride * 1.3).toFixed(2) + 'deg');
      el.style.setProperty('--torso-sy', (1 + breath * .005).toFixed(4));
      el.style.setProperty('--head-x', (stride * 2.4 + inspectPan * 4.5).toFixed(2) + 'px');
      el.style.setProperty('--head-y', (-6.8 * Math.abs(stride) + breath * 1.8).toFixed(2) + 'px');
      el.style.setProperty('--head-rot', (inspectPan * 6.2 - stride * .9).toFixed(2) + 'deg');
      el.style.setProperty('--shadow-l-op', (.68 - liftL * .38).toFixed(3));
      el.style.setProperty('--shadow-l-sx', (1 + liftL * .18).toFixed(3));
      el.style.setProperty('--shadow-r-op', (.68 - liftR * .38).toFixed(3));
      el.style.setProperty('--shadow-r-sx', (1 + liftR * .18).toFixed(3));
    }

    function render(now = performance.now()) {
      const mobileTouch = coarsePointer.matches || cachedViewportW <= 820;
      const viewport = mobileTouch ? stableViewport : innerHeight;
      const animate = !reducedMotion.matches;
      site.classList.toggle('cinematic', animate);
      if (!sectionMetrics.length) refreshMetrics(true);
      const targetScroll = scrollY;
      const elapsed = Math.min(50, Math.max(0, now - previousFrameTime));
      previousFrameTime = now;
      // Native-feel low-latency smoothing on mobile touch; cinematic damped inertia on desktop wheel/trackpad.
      const maxStep = viewport * elapsed / (mobileTouch ? 180 : 1150);
      const distance = targetScroll - renderedScroll;
      if (!floorPending) {
        if (!animate || Math.abs(distance) <= (mobileTouch ? .55 : .35)) {
          renderedScroll = targetScroll;
        } else {
          const smoothFactor = 1 - Math.exp(-elapsed / (mobileTouch ? 22 : 100));
          const dampedStep = distance * smoothFactor;
          const clampedStep = Math.sign(dampedStep) * Math.min(Math.abs(dampedStep), maxStep);
          renderedScroll += clampedStep;
        }
      }
      const bounds = sectionMetrics.map(m => ({
        top: m.top - renderedScroll,
        height: m.height,
      }));
      const active = Math.max(0, bounds.findLastIndex(rect => rect.top <= 1));
      const enteringDispatch = active === dispatch - 1;
      const blendRatio = active === 0 ? .42 : enteringDispatch ? .32 : active === dispatch ? .075 : .18;
      const blendDistance = Math.min(active === 0 ? 340 : enteringDispatch ? 300 : 144, viewport * blendRatio);
      const next = bounds[active + 1];
      const blend = animate && next && blendDistance > 0 ? ease(1 - next.top / blendDistance) : 0;
      const sectionProgress = idx => {
        if (idx < 0 || idx >= bounds.length) return 0;
        const {top, height} = bounds[idx];
        const dur = animate && idx < sections.length - 1 ? height : height - viewport;
        return clamp(-top / Math.max(1, dur));
      };
      const towerProgress = sectionProgress(tower);
      const towerFlyIn = animate ? clamp((towerProgress - .77) / .23) : 0;
      const towerPortal = animate && active === tower ? ease((towerFlyIn - .62) / .34) : 0;
      const equipWipe = animate && active === interior ? ease((sectionProgress(interior) - .86) / .14) : 0;
      const fleetPush = animate && active === equipment ? ease((sectionProgress(equipment) - .78) / .22) : 0;
      const scalePush = animate && active === fleet ? ease((sectionProgress(fleet) - .80) / .20) : 0;
      const concreteRise = animate && active === scaleSec ? ease((sectionProgress(scaleSec) - .72) / .28) : 0;
      const concreteSlide = animate && active === concrete ? ease((sectionProgress(concrete) - .68) / .32) : 0;
      const contactRise = animate && active === erection ? ease((sectionProgress(erection) - .78) / .22) : 0;
      const equipSplitLive = animate ? ease((sectionProgress(equipment) - .24) / .34) : 1;

      const customHandover = active === tower ? towerPortal
        : active === interior ? equipWipe
        : active === equipment ? fleetPush
        : active === fleet ? scalePush
        : active === scaleSec ? concreteRise
        : active === concrete ? concreteSlide
        : active === erection ? contactRise
        : null;
      const effectiveBlend = customHandover !== null ? customHandover : blend;
      const visibleChapter = effectiveBlend > .5 ? active + 1 : active;
      const introHandoff = animate ? blendDistance + 24 : 24;
      const introDistance = Math.max(1, bounds[0].height - introHandoff);
      const introPercent = active === 0 ? Math.floor(100 * clamp(-bounds[0].top / introDistance)) : 100;
      loadReadout.textContent = String(introPercent);
      site.style.setProperty('--readiness', introPercent + '%');
      quickNav.hidden = visibleChapter === 0;
      header.classList.toggle('tower-header', visibleChapter === tower);

      site.style.setProperty('--progress', (100 * clamp(renderedScroll / docScrollMax)) + '%');
      site.style.setProperty('--opening-handoff', active === 0 ? blend : 1);
      const visibleId = sections[visibleChapter].id;
      const lightHeader = ['fabrication', 'logistics', 'fleet', 'concrete', 'contact'].includes(visibleId)
        || (visibleId === 'equipment' && equipSplitLive > .42);
      header.classList.toggle('light', lightHeader);

      const solidWipeNext = animate && (
        (active === interior && equipWipe > 0)
        || (active === equipment && fleetPush > 0)
        || (active === fleet && scalePush > 0)
        || (active === scaleSec && concreteRise > 0)
        || (active === concrete && concreteSlide > 0)
        || (active === erection && contactRise > 0)
      );

      for (const [index, section] of sections.entries()) {
        const {top, height} = bounds[index];
        const duration = animate && index < sections.length - 1 ? height : height - viewport;
        const progress = clamp(-top / Math.max(1, duration));
        const opacity = index === active
          ? 1
          : index === active + 1
            ? (solidWipeNext ? 1 : effectiveBlend)
            : 0;
        const panel = panels[index];
        const isPanelVisible = opacity > 0 || (section.id === 'fabrication' && animate && active === 0 && blend > 0);
        if (!isPanelVisible && !wasPanelVisible[index]) {
          if (chapterLinks[index]) chapterLinks[index].removeAttribute('aria-current');
          continue;
        }
        wasPanelVisible[index] = isPanelVisible;
        panel.inert = animate && index !== visibleChapter;
        panel.style.setProperty('--scene-opacity', opacity);
        panel.style.setProperty('--scene-visibility', isPanelVisible ? 'visible' : 'hidden');
        // Keep #concrete above #erection while it slides horizontally left to uncover #erection underneath.
        const sceneLayer = index === concrete && active === concrete && concreteSlide > 0
          ? index + 3
          : index + 1;
        panel.style.setProperty('--scene-layer', sceneLayer);
        if (section.id === 'fabrication') {
          const entering = animate && active === 0 && blend > 0;
          panel.style.setProperty('--scene-opacity', entering ? 1 : opacity);
          panel.style.clipPath = entering ? openingWipe(blend) : '';
          section.style.setProperty('--crane-arrival', !animate || active >= index ? 1 : blend);
          section.style.setProperty('--load-lineup', animate ? ease((progress - .48) / .46) : 0);
          const settle = ease(progress / .27);
          const slack = 1 - ease((progress - .28) / .21);
          const sway = Math.sin(progress * 4 * Math.PI) * (1 - ease(progress / .53));
          section.style.setProperty('--rig-settle', animate ? settle * slack : 0);
          section.style.setProperty('--rig-sway', animate ? sway : 0);
        }
        section.style.setProperty('--step', progress);
        const caption = index === interior && active === tower
          ? ease((towerPortal - .55) / .45) * .78
          : index === erection && active === concrete && concreteSlide > 0
            ? ease(concreteSlide * 1.35) * .78
            : index === active
              ? (.78 + .22 * ease(progress / .16)) * (customHandover !== null ? 1 : (1 - effectiveBlend))
              : 0;
        section.style.setProperty('--caption', caption);
        if (index === dispatch) {
          // Continue past the trades cards, live metrics, and trailer interior to the far-door reveal.
          const landingPhase = .20;
          const time = progress < landingPhase
            ? 3.30 + progress / landingPhase * (4.56 - 3.30)
            : 4.56 + (progress - landingPhase) / (1 - landingPhase) * (16.97 - 4.56);
          const from = (start, end) => ease((time - start) / (end - start));
          const landing = animate ? from(3.38, 4.16) : 1;
          const sideTurn = animate ? from(4.56, 5.68) : 0;
          const platformSweep = animate ? from(11.40, 11.96) : 0;
          const cameraOrbit = animate ? from(11.96, 13.20) : 0;
          const travel = animate ? from(5.45, 11.40) : 0;
          const drive = animate ? .28 * sideTurn + 1.85 * travel : 0;
          const arc = animate ? -.07 * sideTurn + .07 * travel : 0;
          const bank = 2 * Math.sin(Math.PI * sideTurn);
          const doors = animate ? from(13.64, 14.15) : 0;
          const camera = animate ? from(11.96, 13.20) : 0;
          const tunnel = animate ? from(14.87, 15.61) : 0;
          const aperture = animate ? from(15.00, 15.54) : 0;
          const dispatchCards = animate ? from(4.70, 7.20) + from(7.75, 10.65) : 0;
          const metricsProgress = animate ? clamp((time - 7.95) / 3.15) : 1;
          const countProgress = animate ? ease(metricsProgress) : 1;
          section.style.setProperty('--landing', landing);
          section.style.setProperty('--truck-angle', (90 * sideTurn) + 'deg');
          section.style.setProperty('--truck-bank', bank + 'deg');
          const trailerTurn = animate ? from(4.77, 5.94) : 0;
          const steering = Math.sin(Math.PI * sideTurn);
          section.style.setProperty('--truck-steer', (18 * steering) + 'deg');
          section.style.setProperty('--trailer-yaw', (90 * (trailerTurn - sideTurn)) + 'deg');
          section.style.setProperty('--truck-drive', drive);
          section.style.setProperty('--loading-bay-departure', animate ? from(4.56, 7.28) : 0);
          section.style.setProperty('--truck-arc', (arc * 100) + 'vw');
          section.style.setProperty('--truck-camera', camera);
          section.style.setProperty('--dispatch-close-scale', Math.min(2.1, viewport / 370, innerWidth / 340));
          section.style.setProperty('--truck-camera-orbit', cameraOrbit);
          section.style.setProperty('--dispatch-rear-approach', animate ? from(12.92, 13.44) : 0);
          section.style.setProperty('--dispatch-door-push', animate ? from(14.15, 14.81) : 0);
          section.style.setProperty('--dispatch-cards', dispatchCards);
          section.style.setProperty('--metrics-progress', metricsProgress);
          section.style.setProperty('--metrics-peak', animate ? ease((metricsProgress - .72) / .24) : 1);
          const histBarCount = dispatchHistBars.length;
          dispatchHistBars.forEach((bar, barIndex) => {
            const start = (barIndex / histBarCount) * .68;
            bar.style.setProperty('--bar-fill', animate ? ease((metricsProgress - start) / .32) : 1);
          });
          dispatchMetricValues.forEach(node => {
            const target = Number(node.dataset.metricTarget || 0);
            const suffix = node.dataset.metricSuffix || '';
            const current = Math.round(target * countProgress);
            node.textContent = countProgress <= 0 ? '0' : `${current}${countProgress >= .96 ? suffix : ''}`;
          });
          section.style.setProperty('--rear-doors', doors);
          section.style.setProperty('--tunnel', tunnel);
          section.style.setProperty('--exit-doors', animate ? from(15.65, 16.23) : 0);
          section.style.setProperty('--exit-travel', animate ? from(16.27, 16.97) : 0);
          const deckCopy = animate ? opacity * (1 - from(12.50, 13.10)) : 1;
          section.style.setProperty('--deck', deckCopy);
          section.style.setProperty('--dispatch-copy-visibility', deckCopy > .05 ? 'visible' : 'hidden');
          section.style.setProperty('--hoist-release', animate ? from(4.28, 4.55) : 1);
          if (active === dispatch && platformSweep > 0) {
            const {width, height} = panels[index].getBoundingClientRect();
            const copyTop = panels[index].querySelector('.dispatch-deck').offsetTop;
            const projectedGround = groundAnchors.map(anchor => anchor.getBoundingClientRect());
            const laneReveal = from(12.08, 13.20);
            const [rearContact, frontContact] = tireContacts.map(anchor => anchor.getBoundingClientRect());
            const wheelSpan = frontContact.left - rearContact.left;
            const slope = wheelSpan > 12 ? (frontContact.top - rearContact.top) / wheelSpan : 0;
            const contactReveal = from(11.40, 11.56);
            const edgeAt = x => height / 2 + (rearContact.top + (x - rearContact.left) * slope - height / 2) * contactReveal;
            // Turn the lower edge first so the top edge stays under the parked wheels.
            const lowerEdgeLift = Math.min(width * .17, height * .24) * platformSweep * (1 - laneReveal);
            const widePlatform = [
              [0, edgeAt(0)],
              [width, edgeAt(width)],
              [width, Math.max(edgeAt(width) + 1, height - lowerEdgeLift)],
              [0, Math.max(edgeAt(0) + 1, height)],
            ];
            const foreground = from(12.47, 13.20);
            const outline = projectedGround.map(({left, top}, corner) => {
              const [x, y] = widePlatform[corner];
              if (corner >= 2 && foreground > 0) {
                const far = projectedGround[3 - corner];
                const extend = Math.max(0, height - top) * foreground;
                if (top > far.top + 1) left += extend * (left - far.left) / (top - far.top);
                top += extend;
              }
              return [x + (left - x) * laneReveal, y + (top - y) * laneReveal];
            });
            section.style.setProperty('--dispatch-ground-outline', `polygon(${outline.map(([x, y]) => `${x}px ${y}px`).join(', ')})`);
            const edgeDepth = Math.min(54, height * .065) * platformSweep * (1 - cameraOrbit);
            const [edgeStart, edgeEnd] = [outline[1], outline[2]];
            const edge = [
              edgeStart, edgeEnd,
              [edgeEnd[0] + edgeDepth * .32, edgeEnd[1] + edgeDepth],
              [edgeStart[0] + edgeDepth * .20, edgeStart[1] + edgeDepth * .65],
            ];
            section.style.setProperty('--dispatch-platform-edge', `polygon(${edge.map(([x, y]) => `${x}px ${y}px`).join(', ')})`);
            // Map the lower panel's corners onto the same surface as the truck tires.
            const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = outline;
            const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
            const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
            const determinant = dx1 * dy2 - dx2 * dy1;
            if (Math.abs(determinant) > 1) {
              const g = (dx3 * dy2 - dx2 * dy3) / determinant;
              const h = (dx1 * dy3 - dx3 * dy1) / determinant;
              const matrix = [
                (x1 - x0 + g * x1) / width, (y1 - y0 + g * (y1 - copyTop)) / width, 0, g / width,
                (x3 - x0 + h * x3) / (height / 2), (y3 - y0 + h * (y3 - copyTop)) / (height / 2), 0, h / (height / 2),
                0, 0, 1, 0, x0, y0 - copyTop, 0, 1,
              ];
              section.style.setProperty('--dispatch-copy-transform', `matrix3d(${matrix.join(', ')})`);
            } else {
              section.style.removeProperty('--dispatch-copy-transform');
            }
          } else if (section.style.getPropertyValue('--dispatch-ground-outline')) {
            section.style.removeProperty('--dispatch-ground-outline');
            section.style.removeProperty('--dispatch-platform-edge');
            section.style.removeProperty('--dispatch-copy-transform');
          }
          if (active === dispatch && tunnel > 0) {
            const opening = trailerOpening.getBoundingClientRect();
            const {clientWidth: width, clientHeight: height} = trailerPassage;
            const insets = [opening.top, width - opening.right, height - opening.bottom, opening.left];
            trailerPassage.style.setProperty('--portal-mask', `inset(${insets.map(edge => `${Math.max(0, edge) * (1 - aperture)}px`).join(' ')})`);
            trailerPassage.style.setProperty('--portal-center-x', `${(opening.left + opening.width / 2) * (1 - aperture) + width * aperture / 2}px`);
            trailerPassage.style.setProperty('--portal-center-y', `${(opening.top + opening.height / 2) * (1 - aperture) + height * aperture / 2}px`);
          }
        }
        if (index === tower) {
          const frameProgress = clamp((progress - .07) / .39);
          const glazeProgress = clamp((progress - .48) / .15);
          const complete = animate ? glazeProgress >= .985 : progress >= .55;
          const flyIn = animate ? clamp((progress - .77) / .23) : 0;
          const flyCurve = ease(flyIn);
          const hudFade = 1 - ease(flyIn / .18);
          const uiShow = animate ? (index === active ? ease((progress - .02) / .06) * hudFade : 0) : 1;
          const frameY = steppedFloorY(frameFloorStops, frameProgress, .88);
          const glazeY = steppedFloorY(glazeFloorStops, glazeProgress, .90);
          const frameClip = towerClipPercent(frameY);
          const glazeClip = towerClipPercent(glazeY);
          const buildRatio = animate ? clamp((progress - .05) / .58) : (complete ? 1 : .33);
          const push = ease((progress - .48) / .29);
          if (!skyInitialized) {
            skyScrollSmoothed = progress;
            skyInitialized = true;
          } else if (animate) {
            const skyEase = 1 - Math.exp(-elapsed / 320);
            skyScrollSmoothed += (progress - skyScrollSmoothed) * skyEase;
            if (active === tower || visibleChapter === tower) {
              skyWindPhase += elapsed * .000014;
            }
          } else {
            skyScrollSmoothed = progress;
          }
          const smoothBuild = animate ? clamp((skyScrollSmoothed - .05) / .58) : buildRatio;
          towerZooming = flyIn > .005;
          if (!towerZooming) {
            lockedFloor = hoveredFloor || Number(floorPicker.elements.floor.value) || 8;
          }
          const targetNormY = .8641 - (lockedFloor - 1) * .04326;
          const targetPct = towerClipPercent(targetNormY);
          const shotH = towerRaisedShot.clientHeight || innerHeight;
          const targetElemY = (targetPct / 100) * shotH;
          const towerZoom = 1 + push * .045 + Math.pow(flyCurve, 1.85) * 8.8;
          const maxPanDown = targetElemY * (towerZoom - 1);
          const maxPanUp = (shotH - targetElemY) * (towerZoom - 1);
          const rawPanY = (shotH * .5 - targetElemY) * ease(flyIn * 1.25);
          const flyPanY = Math.max(-maxPanUp, Math.min(maxPanDown, rawPanY));
          const glassPass = ease((flyIn - .56) / .38);
          section.style.setProperty('--tower-ui', uiShow);
          section.style.setProperty('--highlight-fade', complete ? hudFade : 0);
          section.style.setProperty('--cloud-far-x', animate ? wrap01(skyWindPhase * .45 + skyScrollSmoothed * .24) : 0);
          section.style.setProperty('--cloud-mid-x', animate ? wrap01(skyWindPhase * .80 + skyScrollSmoothed * .42 + .37) : .37);
          section.style.setProperty('--cloud-near-x', animate ? wrap01(skyWindPhase * 1.25 + skyScrollSmoothed * .62) : 0);
          section.style.setProperty('--sky-progress', smoothBuild);
          section.style.setProperty('--cleared-cut', Math.min(frameClip, glazeClip) + '%');
          section.style.setProperty('--frame-clip', frameClip + '%');
          section.style.setProperty('--frame-show', animate ? (frameProgress > 0 && glazeClip > frameClip ? 1 : 0) : 1);
          section.style.setProperty('--glaze-clip', glazeClip + '%');
          section.style.setProperty('--glaze-show', animate ? (glazeProgress > 0 ? 1 : 0) : (complete ? 1 : 0));
          section.style.setProperty('--push', push);
          section.style.setProperty('--tower-zoom', towerZoom);
          section.style.setProperty('--fly-origin-y', targetElemY + 'px');
          section.style.setProperty('--fly-pan-y', flyPanY + 'px');
          section.style.setProperty('--fly-sky-zoom', Math.pow(flyCurve, 1.7) * 2.4);
          section.style.setProperty('--glass-pass', glassPass);
          section.style.setProperty('--finished', complete ? 1 : 0);
          floorPicker.hidden = !complete || flyIn > .18 || visibleChapter !== tower;
          panels[tower].classList.toggle('floor-ready', !floorPicker.hidden);
          drawFloorHighlight();
          if (complete) {
            towerStatus.dataset.mode = 'floors';
            towerCounterLabel.textContent = 'Floor';
            towerCounterTotal.textContent = '/ 14';
            towerReadout.textContent = String(lockedFloor).padStart(2, '0');
            section.style.setProperty('--build-readout', (lockedFloor / 14 * 100) + '%');
            floorLabel.textContent = `Floor ${lockedFloor} / Interior fit-out`;
          } else {
            towerStatus.dataset.mode = 'build';
            towerCounterLabel.textContent = 'Day';
            towerCounterTotal.textContent = '/ 365';
            const day = Math.max(1, Math.min(365, Math.round(1 + buildRatio * 364)));
            towerReadout.textContent = String(day).padStart(3, '0');
            section.style.setProperty('--build-readout', (buildRatio * 100) + '%');
          }
          const stage = complete ? 2 : frameProgress > 5 / 13 ? 1 : 0;
          labels.forEach((label, labelIndex) => label.classList.toggle('active', labelIndex === stage));
        }
        if (index === interior) {
          const interiorEnter = !animate || active >= interior ? 1 : active === tower ? towerPortal : 0;
          section.style.setProperty('--interior-enter', interiorEnter);
          if (animate && (active === interior || visibleChapter === interior)) {
            fitAmbientTime += elapsed * .001;
          }
          // 4-stage animated crew transformation: Shell -> Engineers Working -> Finished Room -> Articulated Lead FORMA Engineer Handover
          const workReveal = animate ? ease((progress - .08) / .16) : 0;
          const workSweep = animate ? clamp((progress - .12) / .34) : 0;
          const finishReveal = animate ? ease((progress - .44) / .20) : 1;
          const workFx = animate ? ease((progress - .12) / .08) * (1 - ease((progress - .46) / .10)) : 0;

          // Mid-ground FORMA supervisor walks down the left conference/pantry corridor during finish & handover
          const midWalk = animate ? ease((progress - .48) / .24) : 1;
          const midOpacity = animate ? ease((progress - .48) / .08) * (1 - ease((progress - .88) / .10)) : 1;
          const midStrideAmp = animate ? ease(midWalk / .15) * (1 - ease((midWalk - .74) / .26)) : 0;
          const midStride = Math.sin(midWalk * Math.PI * 4.0) * midStrideAmp;
          const midInspect = animate ? ease((midWalk - .68) / .26) * (.45 + .55 * Math.sin(fitAmbientTime * 1.1 + 1.2)) : 0;
          const midBreath = animate ? Math.sin(fitAmbientTime * 1.9 + .8) : 0;

          // Foreground Lead FORMA Engineer walks STRAIGHT FORWARD from lens into the room with real alternating footsteps
          const walk = animate ? ease((progress - .58) / .26) : 1;
          const leadOpacity = animate ? ease((progress - .57) / .07) : 1;
          const strideAmp = animate ? ease(walk / .12) * (1 - ease((walk - .76) / .24)) : 0;
          const stride = Math.sin(walk * Math.PI * 5.0) * strideAmp;
          const inspectSettle = animate ? ease((walk - .72) / .24) : 1;
          const inspectPan = animate ? inspectSettle * (.55 * Math.sin(fitAmbientTime * .95) + .35) : 0;
          const breath = animate ? Math.sin(fitAmbientTime * 2.1) * (1 - strideAmp * .6) : 0;
          // Straight-ahead perspective depth path (converging gently toward room center — zero sideways crab-walking!)
          const leadX = (1 - walk) * 4.5;
          const leadY = (1 - walk) * 24 - walk * 1.5;
          const leadScale = 1.42 - walk * .55;

          const activeBeam1 = Math.sin(Math.PI * clamp((workReveal - .02) / .96));
          const activeBeam2 = Math.sin(Math.PI * clamp((finishReveal - .02) / .96));
          const scanX = finishReveal > .01 ? finishReveal : workReveal;
          const beam = animate ? Math.max(activeBeam1 * .85, activeBeam2) : 0;
          const overallFit = animate ? clamp((progress - .06) / .78) : 1;

          section.style.setProperty('--work-opacity', ease(workReveal * 2.4));
          section.style.setProperty('--work-progress', workReveal);
          section.style.setProperty('--work-sweep', workSweep);
          section.style.setProperty('--work-fx', workFx);
          section.style.setProperty('--fit', ease(finishReveal * 2.2));
          section.style.setProperty('--fit-progress', finishReveal);
          section.style.setProperty('--fit-mask', ((1 - finishReveal) * 100) + '%');
          section.style.setProperty('--scan-x', scanX);
          section.style.setProperty('--fit-beam', beam);
          section.style.setProperty('--fit-readout', (overallFit * 100) + '%');

          section.style.setProperty('--mid-opacity', midOpacity);
          section.style.setProperty('--mid-x', ((1 - midWalk) * 5 - midWalk * 3.5).toFixed(2) + 'vw');
          section.style.setProperty('--mid-y', ((1 - midWalk) * 4.5).toFixed(2) + 'vh');
          section.style.setProperty('--mid-scale', (1.06 - midWalk * .20).toFixed(4));
          poseEngineer(fitMidRig, midStride, midInspect, ease((midWalk - .65) / .30) * .7, midBreath);

          section.style.setProperty('--lead-opacity', leadOpacity);
          section.style.setProperty('--lead-x', leadX.toFixed(2) + 'vw');
          section.style.setProperty('--lead-y', leadY.toFixed(2) + 'vh');
          section.style.setProperty('--lead-scale', leadScale.toFixed(4));
          poseEngineer(fitLeadRig, stride, inspectPan, inspectSettle, breath);

          const fitStep = walk >= .14 ? 3 : finishReveal >= .32 ? 2 : workReveal >= .20 ? 1 : 0;
          const fitNames = ['01 · Structural shell', '02 · Crew build & MEP', '03 · Architectural finish', '04 · Lead handover'];
          fitReadout.textContent = fitNames[fitStep];
          if (fitPct) fitPct.textContent = `${Math.round(overallFit * 100)}%`;
          fitStagePills.forEach((pill, pillIdx) => {
            pill.classList.toggle('active', pillIdx === fitStep);
            pill.classList.toggle('done', pillIdx < fitStep);
          });
        }
        if (index === equipment) {
          const equipEnter = !animate || active >= equipment ? 1 : active === interior ? equipWipe : 0;
          const equipExit = !animate ? 0 : active === equipment ? fleetPush : active > equipment ? 1 : 0;
          const equipDrive = !animate ? 1 : active > equipment ? 1 : active === equipment ? ease(.35 + progress / .36 * .65) : equipWipe * .35;
          const equipSplit = !animate ? 1 : active > equipment ? 1 : active === equipment ? ease((progress - .24) / .34) : 0;
          const equipCopy = !animate ? 1 : active > equipment ? 1 : active === equipment ? ease((progress - .34) / .24) : 0;
          section.style.setProperty('--equip-enter', equipEnter);
          section.style.setProperty('--equip-exit', equipExit);
          section.style.setProperty('--equip-drive', equipDrive);
          section.style.setProperty('--equip-split', equipSplit);
          section.style.setProperty('--equip-copy', equipCopy);
        }
        if (index === fleet) {
          const fleetEnter = !animate || active >= fleet ? 1 : active === equipment ? fleetPush : 0;
          const fleetDrive = !animate ? 1 : active > fleet ? 1 : active === fleet ? ease(.45 + progress / .48 * .55) : fleetPush * .45;
          const fleetCruise = !animate ? 0 : active === fleet ? ease((progress - .30) / .52) : active > fleet ? 1 : 0;
          const fleetStats = !animate ? 1 : active > fleet ? 1 : active === fleet ? ease((progress - .10) / .54) : 0;
          section.style.setProperty('--fleet-enter', fleetEnter);
          section.style.setProperty('--fleet-drive', fleetDrive);
          section.style.setProperty('--fleet-cruise', fleetCruise);
          section.style.setProperty('--fleet-ui', 1);
          fleetStatNodes.forEach(node => {
            const target = Number(node.dataset.fleetTarget || 0);
            const current = Math.round(target * fleetStats);
            node.textContent = current.toLocaleString('en-US');
          });
        }
        if (index === scaleSec) {
          const scaleEnter = !animate || active >= scaleSec ? 1 : active === fleet ? scalePush : 0;
          const scaleReveal = !animate ? 1 : active > scaleSec ? 1 : active === scaleSec ? ease(.12 + progress / .58 * .88) : scalePush * .12;
          section.style.setProperty('--scale-enter', scaleEnter);
          section.style.setProperty('--scale-reveal', scaleReveal);
          if (scaleCountNode) {
            const target = Number(scaleCountNode.dataset.scaleTarget || 310);
            scaleCountNode.textContent = String(Math.round(target * scaleReveal));
          }
        }
        if (index === concrete) {
          const concreteEnter = !animate || active >= concrete ? 1 : active === scaleSec ? concreteRise : 0;
          const concreteExit = !animate ? 0 : active === concrete ? concreteSlide : active > concrete ? 1 : 0;
          const concreteElevation = !animate ? 1 : active > concrete ? 1 : active === concrete ? ease(.5 + progress / .35 * .5) : concreteRise * .5;
          section.style.setProperty('--concrete-enter', concreteEnter);
          section.style.setProperty('--concrete-slide', concreteExit);
          section.style.setProperty('--concrete-rise', concreteElevation);
        }
        if (index === erection) {
          const lift = animate ? ease((progress - .04) / .70) : 1;
          const erectionEnter = !animate || active >= erection ? 1 : active === concrete ? concreteSlide : 0;
          section.style.setProperty('--lift', lift);
          section.style.setProperty('--erection-enter', erectionEnter);
          section.dataset.liftStage = lift > .85 ? 'secured' : lift > .24 ? 'raising' : 'rigging';
        }
        if (index === contact) {
          const contactEnter = !animate || active >= contact ? 1 : active === erection ? contactRise : 0;
          const hookDrop = !animate ? 1 : active >= contact ? ease(.45 + progress / .55 * .55) : contactRise * .45;
          section.style.setProperty('--contact-enter', contactEnter);
          section.style.setProperty('--hook-drop', hookDrop);
        }
        if (chapterLinks[index]) {
          if (index === visibleChapter) chapterLinks[index].setAttribute('aria-current', 'location');
          else chapterLinks[index].removeAttribute('aria-current');
        }
      }

      frame = 0;
      const ambientLive = animate && !document.hidden && (
        active === tower || visibleChapter === tower || active === interior || visibleChapter === interior
      );
      if ((!floorPending && renderedScroll !== targetScroll) || ambientLive) scheduleRender();
    }

    function scheduleRender() {
      if (!frame) frame = requestAnimationFrame(render);
    }

    function openingWipe(progress) {
      const strips = 9;
      const edges = Array.from({length: strips}, (_, column) => {
        const x = column / strips * 100;
        const nextX = (column + 1) / strips * 100;
        const offset = column * .048;
        const height = (1 - ease((progress - offset) / .61)) * 100;
        return `${x}% ${height}%, ${nextX}% ${height}%`;
      });
      return `polygon(0 100%, ${edges.join(', ')}, 100% 100%)`;
    }

    function setMenu(open) {
      nav.hidden = !open;
      menu.setAttribute('aria-expanded', open);
    }

    function handleEscape(event) {
      if (event.key === 'Escape' && !nav.hidden) {
        setMenu(false);
        menu.focus();
      }
    }

    function handleMenu() {
      setMenu(nav.hidden);
    }

    function handleChapter(event) {
      if (event.target.closest('a')) setMenu(false);
    }

    function towerImageBounds() {
      const shot = towerFinishedShot || panels[tower].querySelector('.finished');
      const rect = shot.getBoundingClientRect();
      const scale = Math.max(rect.width / TOWER_W, rect.height / TOWER_H);
      const width = TOWER_W * scale;
      const height = TOWER_H * scale;
      return {
        left: rect.left + (rect.width - width) * towerFinishedPosX,
        top: rect.top + (rect.height - height) * towerFinishedPosY,
        width,
        height,
      };
    }

    function drawFloorHighlight() {
      const visible = !floorPicker.hidden;
      if (!visible) {
        hoveredFloor = 0;
        floorHighlight.dataset.visible = 'false';
        floorHighlight.dataset.ready = 'false';
        return;
      }
      if (floorPending) return;
      const wasVisible = floorHighlight.dataset.visible === 'true';
      const floor = towerZooming ? lockedFloor : (hoveredFloor || Number(floorPicker.elements.floor.value) || 8);
      if (!towerZooming) lockedFloor = floor;
      floorHighlight.hidden = false;
      floorHighlight.dataset.zooming = String(towerZooming);
      floorHighlight.dataset.hovered = String(!towerZooming && Boolean(hoveredFloor));
      panels[tower].dataset.floorHovered = String(!towerZooming && Boolean(hoveredFloor));
      floorHighlight.querySelector('span').textContent = `Level ${String(floor).padStart(2, '0')}`;
      if (towerStatus.dataset.mode === 'floors') {
        towerReadout.textContent = String(floor).padStart(2, '0');
        sections[tower].style.setProperty('--build-readout', (floor / 14 * 100) + '%');
      }
      const image = towerImageBounds();
      const panel = panels[tower].getBoundingClientRect();
      floorHighlight.style.setProperty('--floor-highlight-x', (image.left - panel.left + .3782 * image.width) + 'px');
      floorHighlight.style.setProperty('--floor-highlight-y', (image.top - panel.top + (.8641 - (floor - 1) * .04326 - .0216) * image.height) + 'px');
      floorHighlight.style.setProperty('--floor-highlight-width', (.2435 * image.width) + 'px');
      floorHighlight.style.setProperty('--floor-highlight-height', (.04326 * image.height) + 'px');
      if (!wasVisible) {
        floorHighlight.dataset.ready = 'false';
        void floorHighlight.offsetWidth;
        floorHighlight.dataset.ready = 'true';
        floorHighlight.dataset.visible = 'true';
      }
    }

    function floorAtPointer(event) {
      if (floorPicker.hidden || floorPending || towerZooming || event.target.closest('form, a, button')) return 0;
      const image = towerImageBounds();
      const x = (event.clientX - image.left) / image.width;
      const y = (event.clientY - image.top) / image.height;
      if (x < .378 || x > .622 || y < .28 || y > .886) return 0;
      return Math.min(14, Math.max(1, 1 + Math.round((.8641 - y) / .04326)));
    }

    function showHoveredFloor(floor) {
      if (hoveredFloor === floor) return;
      hoveredFloor = floor;
      drawFloorHighlight();
    }

    function handleTowerPointer(event) {
      if (event.pointerType !== 'touch') showHoveredFloor(floorAtPointer(event));
    }

    function clearFloorHover() {
      showHoveredFloor(0);
    }

    function selectTowerFloor(event) {
      const floor = floorAtPointer(event);
      if (!floor) return;
      floorPicker.elements.floor.value = String(floor);
      hoveredFloor = 0;
      drawFloorHighlight();
      floorPicker.requestSubmit();
    }

    function handleScroll() {
      previousScroll = scrollY;
      scheduleRender();
    }

    const interiorImages = [...panels[interior].querySelectorAll('.shot')];
    const floorEight = interiorImages.map(image => image.getAttribute('src'));
    const floorStatus = floorPicker.querySelector('[role="status"]');
    const floorAssets = {};
    const floorImages = floor => floorAssets[floor] || floorEight;

    async function exploreFloor(event) {
      event.preventDefault();
      if (floorPicker.hidden) return;
      const floor = Number(floorPicker.elements.floor.value) || 8;
      lockedFloor = floor;
      floorLabel.textContent = `Floor ${floor} / Interior fit-out`;
      floorStatus.textContent = '';
      const sources = floorImages(floor);
      if (sources && sources.length === interiorImages.length) {
        interiorImages.forEach((image, index) => {
          if (image.getAttribute('src') !== sources[index]) image.src = sources[index];
        });
      }
      const targetY = Math.round(sections[interior].getBoundingClientRect().top + scrollY + 2);
      if (reducedMotion.matches) {
        window.scrollTo({top: targetY, behavior: 'instant'});
      } else {
        window.scrollTo({top: targetY, behavior: 'smooth'});
      }
      scheduleRender();
    }

    function handleContactToggle() {
      if (!contactBrief) return;
      contactBrief.hidden = !contactBrief.hidden;
      if (!contactBrief.hidden) {
        const emailInput = contactBrief.querySelector('input');
        if (emailInput) emailInput.focus();
      }
    }

    async function handleContactSubmit(event) {
      event.preventDefault();
      if (!contactMsg || !contactBrief) return;
      const formData = new FormData(contactBrief);
      const email = String(formData.get('email') || '').trim();
      const scope = String(formData.get('scope') || '').trim();
      const submitBtn = contactBrief.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      contactMsg.textContent = 'Logging inquiry with FORMA engineering desk...';
      try {
        const res = await fetch('/api/quotes', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            name: email.split('@')[0] || 'Site Inquiry',
            email,
            company: 'Showcase Quick Inquiry',
            trade: 'Steel Structures',
            scope,
            targetStart: '2026-Q3',
          }),
        });
        const data = await res.json();
        if (res.ok && data?.quote?.id) {
          contactMsg.innerHTML = `Saved as <strong>${data.quote.id}</strong> — <a href="/workspace" style="text-decoration:underline">Track in Workspace →</a>`;
          contactBrief.reset();
        } else {
          contactMsg.textContent = data?.error || 'Could not save inquiry. Please check your entries.';
        }
      } catch {
        contactMsg.textContent = 'Network error saving inquiry — try the Full Quote Form.';
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    }

    function handleResize() {
      refreshMetrics(false);
      scheduleRender();
    }

    function handleOrientation() {
      refreshMetrics(true);
      scheduleRender();
    }

    function handleOutsideTap(event) {
      if (!nav.hidden && !nav.contains(event.target) && !menu.contains(event.target)) {
        setMenu(false);
      }
    }

    function handleSmoothAnchor(event) {
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor || anchor.hasAttribute('data-portal-open')) return;
      const id = anchor.getAttribute('href').slice(1);
      if (!id) return;
      const targetEl = document.getElementById(id);
      if (!targetEl) return;
      event.preventDefault();
      setMenu(false);
      const top = id === 'top' ? 0 : targetEl.offsetTop;
      window.scrollTo({top, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
      scheduleRender();
    }

    panels[tower].addEventListener('pointermove', handleTowerPointer);
    panels[tower].addEventListener('pointerleave', clearFloorHover);
    panels[tower].addEventListener('click', selectTowerFloor);
    floorPicker.addEventListener('change', drawFloorHighlight);
    floorPicker.addEventListener('submit', exploreFloor);
    if (contactTrigger) contactTrigger.addEventListener('click', handleContactToggle);
    if (contactBrief) contactBrief.addEventListener('submit', handleContactSubmit);
    menu.addEventListener('click', handleMenu);
    nav.addEventListener('click', handleChapter);
    site.addEventListener('click', handleSmoothAnchor);
    document.addEventListener('pointerdown', handleOutsideTap);
    document.addEventListener('keydown', handleEscape);
    document.addEventListener('visibilitychange', scheduleRender);
    window.addEventListener('scroll', handleScroll, {passive: true});
    window.addEventListener('resize', handleResize, {passive: true});
    window.addEventListener('orientationchange', handleOrientation);
    reducedMotion.addEventListener('change', handleOrientation);
    coarsePointer.addEventListener('change', handleOrientation);
    render();

    return () => {
      floorPickerActive = false;
      clearTimeout(floorTimer);
      panels[tower].removeEventListener('pointermove', handleTowerPointer);
      panels[tower].removeEventListener('pointerleave', clearFloorHover);
      panels[tower].removeEventListener('click', selectTowerFloor);
      floorPicker.removeEventListener('change', drawFloorHighlight);
      floorPicker.removeEventListener('submit', exploreFloor);
      if (contactTrigger) contactTrigger.removeEventListener('click', handleContactToggle);
      if (contactBrief) contactBrief.removeEventListener('submit', handleContactSubmit);
      cancelAnimationFrame(frame);
      menu.removeEventListener('click', handleMenu);
      nav.removeEventListener('click', handleChapter);
      site.removeEventListener('click', handleSmoothAnchor);
      document.removeEventListener('pointerdown', handleOutsideTap);
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('visibilitychange', scheduleRender);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientation);
      reducedMotion.removeEventListener('change', handleOrientation);
      coarsePointer.removeEventListener('change', handleOrientation);
    };
  }, []);

  return (
    <div className="forma" ref={root}>
      <header>
        <a className="brand" href="#top" aria-label="Forma home">F<b>O</b>RMA</a>
        <nav className="quick-nav" hidden aria-label="Project milestones">
          <a href="#fabrication">Fabrication</a>
          <a href="#structure">Structure</a>
          <a href="#fit-out">Fit-out</a>
          <a href="#equipment">Equipment</a>
          <a href="#fleet">Fleet</a>
          <a href="#erection">Erection</a>
          <Link href="/quote">Quote</Link>
        </nav>
        <div className="header-actions">
          <button type="button" className="menu-chapters" data-chapters-toggle="" aria-expanded="false" aria-controls="chapters" aria-label="Toggle chapter index">
            <span className="chapters-label">Chapters</span>
            <span className="chapters-icon" aria-hidden="true">☰</span>
          </button>
          <Link className="header-signin" href={currentUser ? '/workspace' : '/login'}>
            {currentUser ? `${currentUser.name.split(' ')[0]} · Workspace` : 'Sign In'}
          </Link>
          <Link className="menu header-get-started" href="/get-started">Get Started</Link>
        </div>
      </header>
      <nav id="chapters" className="navlinks" aria-label="Chapters" hidden>
        <a href="#top">Introduction</a>
        <a href="#fabrication">Fabrication</a>
        <a href="#logistics">Loading bay</a>
        <a href="#structure">The structure</a>
        <a href="#fit-out">Interior fit-out</a>
        <a href="#equipment">Heavy lifting</a>
        <a href="#fleet">Own fleet</a>
        <a href="#scale">Track record</a>
        <a href="#concrete">Concrete</a>
        <a href="#erection">Steel erection</a>
        <a href="#contact">Start a project</a>
        <span className="navlinks-divider" aria-hidden="true" />
        <Link className="navlinks-portal" href="/get-started">Get Started →</Link>
        <Link className="navlinks-portal" href="/login">Sign In</Link>
        <Link className="navlinks-portal" href="/signup">Create Account</Link>
        <Link className="navlinks-portal" href="/quote">Request Quote</Link>
        <Link className="navlinks-portal" href="/workspace">Workspace</Link>
      </nav>
      <main>
      <section className="wrap" id="top" style={{'--duration': '.83'}} aria-label="Introduction"><div className="panel intro">
      <div className="hook" aria-hidden="true"></div>
      <div className="intro-readout" aria-hidden="true"><small>Scroll progress</small><strong data-load="">0</strong><span>%</span><i></i></div>
      <div className="hero"><h1 aria-label="Forma"><span className="wordmark-letter">F</span><span className="wordmark-load">O</span><span className="wordmark-letter">RMA</span></h1><p>Construction Group</p></div>
      <a className="scroll" href="#fabrication"><span>Scroll to explore</span><i aria-hidden="true">↓</i></a>
      </div></section>
      <section className="wrap" id="fabrication" style={{'--duration': '.86'}} aria-labelledby="fabrication-title"><div className="panel fabrication">
      <div className="shop-wordmark" aria-hidden="true"><span>F</span><span></span><span>RMA</span><small>Construction Group</small></div>
      <div className="crane" aria-hidden="true">
        <CraneStructure />
        <div className="cable">
          <div className="fabrication-hoist">
            <span className="hoist-block"><i /><i /></span>
            <span className="hoist-shank" />
            <span className="hoist-hook" />
            <span className="hoist-latch" />
            <span className="hoist-sling-eye" />
          </div>
        </div>
        <div className="crate"></div>
      </div>
      <div className="title"><div className="eyebrow">Fabrication</div><h2 id="fabrication-title">Steel in<br />motion.</h2></div><div className="fabrication-plan" aria-hidden="true"><i></i><i></i><i></i></div><div className="datum" aria-hidden="true"></div>
      </div></section>
      <section className="wrap" id="logistics" style={{'--duration': '4.30'}} aria-labelledby="dispatch-title"><div className="panel dispatch">
      <div className="loading-bay" aria-hidden="true">
        <div className="crane dispatch-crane"><div className="mast"><i /></div></div>
        <div className="truck-contact-shadow" />
        <div className="dispatch-hoist"><i /></div>
        <div className="truck-model">
          <div className="dispatch-camera-rig">
            <div className="truck-rig">
              <i className="tire-contact" style={{'--ground-z': '-244px'}} />
              <i className="tire-contact" style={{'--ground-z': '93px'}} />
              {[[125, 1500], [-125, 1500], [-125, -900], [125, -900]].map(([x, z]) => (
                <i className="ground-anchor" key={`${x}-${z}`} style={{'--ground-x': `${x}px`, '--ground-z': `${z}px`}} />
              ))}
              <div className="trailer-rig">
                <div className="truck-solid flatbed"><i /><i /><i /><i /><i /><i /></div>
                <div className="truck-solid load-block">
                  <i />
                  <i className="trailer-rear">
                    <b className="trailer-opening" />
                    <span className="trailer-door-left"><b className="trailer-door-mark">O</b></span>
                    <span className="trailer-door-right"><b className="trailer-door-mark">O</b></span>
                  </i>
                  <i className="trailer-livery"><b>FORMA</b></i>
                  <i className="trailer-livery"><b>FORMA</b></i>
                  <i /><i />
                </div>
                {[-244, -197].flatMap(z => [-64, 64].map(x => (
                  <TruckWheel key={`${x}-${z}`} x={x} z={z} />
                )))}
              </div>
              <div className="truck-solid tractor-frame"><i /><i /><i /><i /><i /><i /></div>
              <i className="fifth-wheel" />
              <div className="truck-solid truck-cab">
                <i className="cab-front"><span className="cab-glass" /><span className="cab-grille" /><span className="cab-badge">F</span><span className="cab-lights" /></i>
                <i /><i /><i /><i /><i />
              </div>
              <i className="cab-mirror cab-mirror-left" /><i className="cab-mirror cab-mirror-right" />
              {[9, 93].flatMap(z => [-64, 64].map(x => (
                <TruckWheel key={`${x}-${z}`} x={x} z={z} />
              )))}
            </div>
          </div>
        </div>
      </div>
      <div className="trailer-passage" aria-hidden="true">
        <div className="passage-camera">
          <div className="passage-shell">
            <i className="passage-wall passage-left" /><i className="passage-wall passage-right" />
            <i className="passage-wall passage-floor" /><i className="passage-wall passage-ceiling" />
            {[0, 1, 2, 3, 4].map(rib => <i className="passage-rib" key={rib} style={{'--rib': rib}} />)}
            <div className="passage-end">
              <img className="passage-site" src="/assets/tower-cleared.jpg" alt="" />
              <div className="passage-exit-layer">
                <div className="passage-exit-left"><i /></div>
                <div className="passage-exit-right"><i /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="dispatch-deck">
        <div className="title"><span className="dispatch-wordmark">F<b>O</b>RMA</span><h2 id="dispatch-title">We engineer, lift and build the <span className="dispatch-outline">structures</span> that hold cities up.</h2></div>
        <div className="dispatch-track">
          <article className="dispatch-card dispatch-panel-intro">
            <div><p className="eyebrow">Fabrication</p><h3>Steel sections</h3><p>Cut, drill, and assemble the frame in the shop.</p></div>
            <div className="dispatch-section-drawing" aria-hidden="true"><i /><span>Section A–A</span></div>
          </article>
          <article className="dispatch-slide dispatch-trades">
            <div className="trades-head">
              <div><div className="eyebrow">Capabilities</div><h3>Three trades. <span>One crew.</span></h3></div>
              <nav className="trades-meta" aria-label="Steelwork services"><a href="#fabrication">01 / Fabrication</a><a href="#fleet">02 / Transport</a><a href="#erection">03 / Erection</a></nav>
            </div>
            <div className="trades-grid">
              <Link className="trade-card trade-card-light" href="/services/steel">
                <div className="trade-card-top">
                  <svg className="trade-illustration" viewBox="0 0 120 68" aria-hidden="true"><path d="M12 62V10M48 62V10M84 62V10M108 62V10M8 14h104M8 34h104M8 54h104M12 14l36 20M84 34l24 20" /></svg>
                  <span className="trade-badge">01</span>
                </div>
                <div className="trade-card-foot">
                  <div><h4>Steel Structures</h4><p>Fabricated I-beams, columns &amp; high-rise frames erected to millimeter tolerance.</p></div>
                  <span className="trade-arrow" aria-hidden="true">→</span>
                </div>
              </Link>
              <Link className="trade-card trade-card-dark" href="/services/concrete">
                <div className="trade-card-top">
                  <svg className="trade-illustration" viewBox="0 0 120 68" aria-hidden="true"><path d="M16 14v42h88V14M16 56h88M28 56V26h64v30M10 62h100M42 26v30M78 26v30" /></svg>
                  <span className="trade-badge">02</span>
                </div>
                <div className="trade-card-foot">
                  <div><h4>Concrete</h4><p>Reinforced structural cores, deep foundations &amp; post-tensioned floor slabs.</p></div>
                  <span className="trade-arrow" aria-hidden="true">→</span>
                </div>
              </Link>
              <Link className="trade-card trade-card-orange" href="/services/civil">
                <div className="trade-card-top">
                  <svg className="trade-illustration" viewBox="0 0 120 68" aria-hidden="true"><path d="M8 22h104M16 22v38M104 22v38M16 46c22-22 66-22 88 0M8 60h104M44 22v14M76 22v14" /></svg>
                  <span className="trade-badge">03</span>
                </div>
                <div className="trade-card-foot">
                  <div><h4>Civil Works</h4><p>Bridges, retaining infrastructure &amp; heavy urban spans engineered for decades.</p></div>
                  <span className="trade-arrow" aria-hidden="true">→</span>
                </div>
              </Link>
            </div>
          </article>
          <article className="dispatch-slide dispatch-metrics">
            <div className="metrics-top">
              <div className="metrics-heading">
                <div className="eyebrow">Track record</div>
                <h3>Built to <span>hold up.</span></h3>
              </div>
              <div className="metrics-histogram">
                <div className="histogram-bars" aria-hidden="true">
                  {[10,15,20,25,30,35,40,44,47,49,52,44,50,56,66,71,76,100].map((height, barIndex) => (
                    <div className={`hist-bar${barIndex >= 14 ? ' hist-orange' : ''}`} key={barIndex} style={{'--h': `${height}%`}} />
                  ))}
                </div>
                <div className="histogram-axis"><span>Annual lift capacity · 2008–2026</span><strong className="histogram-peak">Peak output</strong></div>
              </div>
              <div className="metrics-route-card">
                <span className="route-tag">Direct corridor</span>
                <svg className="route-svg" viewBox="0 0 180 56" aria-hidden="true">
                  <path className="route-track" d="M18 46 Q 74 10, 158 14" />
                  <path className="route-arc" d="M18 46 Q 74 10, 158 14" />
                  <circle cx="18" cy="46" r="4" fill="#eef3f5" />
                  <circle cx="158" cy="14" r="4.5" fill="#ff6b3d" />
                  <text x="28" y="49" fill="#8fa6b3" fontSize="8" fontFamily="Consolas,monospace">YARD</text>
                  <text x="128" y="29" fill="#eef3f5" fontSize="8" fontFamily="Consolas,monospace">SITE</text>
                </svg>
                <div className="route-caption"><strong>Mill-to-site sequence</strong><span>Zero staging delays</span></div>
              </div>
            </div>
            <div className="metrics-bottom">
              <div className="metrics-stats">
                <div className="metric-item"><strong className="metric-value" data-metric-target="18" data-metric-suffix="+">0</strong><span>Years in steel</span></div>
                <div className="metric-item"><strong className="metric-value" data-metric-target="240" data-metric-suffix="+">0</strong><span>Projects raised</span></div>
                <div className="metric-item"><strong className="metric-value" data-metric-target="99" data-metric-suffix="%">0</strong><span>On-schedule lifts</span></div>
              </div>
              <div className="metrics-cta">
                <h4>Got something<br /><span>heavy</span> to raise?</h4>
                <div className="metrics-cta-row">
                  <Link className="metrics-cta-btn" href="/quote"><span>Get a quote</span><i aria-hidden="true">→</i></Link>
                  <div className="metrics-cta-note"><span>Direct engineering review</span><span>48h project turnaround</span></div>
                </div>
              </div>
            </div>
          </article>
        </div>
        <div className="dispatch-strip">
          <div className="dispatch-categories"><Link href="/services/steel">STEEL STRUCTURE</Link><i aria-hidden="true"></i><Link href="/services/concrete">CONCRETE</Link><i aria-hidden="true"></i><Link href="/services/civil">CIVIC WORKS</Link></div>
          <nav className="dispatch-service-links" aria-label="Steelwork services"><a href="#fabrication">Fabrication</a><a href="#fleet">Transport</a><a href="#erection">Erection</a></nav>
        </div>
      </div>
      </div></section>
      <section className="wrap" id="structure" style={{'--duration': '3.60'}} aria-labelledby="structure-title"><div className="panel tower">
      <div className="tower-sky" aria-hidden="true"><div className="tower-sky-base" /><div className="tower-sky-glow" /><div className="tower-cloud tower-cloud-far" /><div className="tower-cloud tower-cloud-mid" /><div className="tower-cloud tower-cloud-near" /></div>
      <img className="shot tower-cleared" src="/assets/tower-cleared-sky.webp" alt="Tower crane over the cleared construction site" /><img className="shot tower-first-frame" src="/assets/tower-base-sky.webp" alt="The first floors of exposed structural steel" /><img className="shot raised" src="/assets/tower-raised-sky.webp" alt="The completed high-rise steel frame" /><img className="shot finished" src="/assets/tower-glazed-sky.webp" alt="The completed glass tower at dusk" />
      <div className="title"><div className="eyebrow">01 · The build</div><h2 id="structure-title">From an empty lot to <span className="tower-title-soft">a 14-storey tower</span></h2><p className="tower-caption">Cleared foundations, crane setup, steel.<br />Floor-by-floor erection — beam by beam.<br />Full curtain-wall glazing &amp; handover.</p></div><div className="tower-status" aria-hidden="true"><div className="tower-counter-row"><span className="tower-counter-label">Day</span><strong data-tower-stage="">001</strong><span className="tower-counter-total">/ 365</span></div><i /><div className="legend"><span className="active"><b>01</b> Base frame</span><span><b>02</b> Steel structure</span><span><b>03</b> Glazed tower</span></div></div><div className="floor-highlight" aria-hidden="true" hidden><span></span></div><form className="floor-picker" hidden><label htmlFor="tower-floor">Hover tower or scroll</label><select name="floor" id="tower-floor" defaultValue="8">{Array.from({length: 14}, (_, index) => index + 1).map(floor => <option key={floor} value={floor}>Floor {floor}</option>)}</select><button type="submit">Enter inside →</button><span role="status"></span></form>
      </div></section>
      <section className="wrap" id="fit-out" style={{'--duration': '2.45'}} aria-labelledby="fit-title"><div className="panel interior">
      <img className="shot" src="/assets/fitout-rough.jpg" alt="Unfinished high-rise interior overlooking the city" />
      <img className="shot working" src="/assets/fitout-working.jpg" alt="FORMA engineers installing drywall, recessed ceiling lighting, and oak flooring" />
      <img className="shot fitted" src="/assets/fitout-complete.jpg" alt="The selected floor after interior fit-out" />
      <div className="fit-work-fx" aria-hidden="true">
        <span className="fit-plumb-line" />
        <span className="fit-led-bloom" />
        <div className="fit-led-row">
          <span className="fit-led-node" style={{'--lx': '46%', '--ly': '42%', '--ls': '44px', '--lat': '.04'}} />
          <span className="fit-led-node" style={{'--lx': '54%', '--ly': '42%', '--ls': '44px', '--lat': '.12'}} />
          <span className="fit-led-node" style={{'--lx': '43%', '--ly': '37%', '--ls': '58px', '--lat': '.22'}} />
          <span className="fit-led-node" style={{'--lx': '57%', '--ly': '37%', '--ls': '58px', '--lat': '.32'}} />
          <span className="fit-led-node" style={{'--lx': '38%', '--ly': '30%', '--ls': '76px', '--lat': '.44'}} />
          <span className="fit-led-node" style={{'--lx': '62%', '--ly': '30%', '--ls': '76px', '--lat': '.56'}} />
        </div>
        <div className="fit-motes">
          <span className="fit-mote" style={{'--mx': '28%', '--my': '52%', '--ms': '4px', '--md': '6.2s', '--mdel': '0s'}} />
          <span className="fit-mote" style={{'--mx': '44%', '--my': '46%', '--ms': '3px', '--md': '7.4s', '--mdel': '-1.8s'}} />
          <span className="fit-mote" style={{'--mx': '58%', '--my': '58%', '--ms': '5px', '--md': '6.8s', '--mdel': '-3.1s'}} />
          <span className="fit-mote" style={{'--mx': '69%', '--my': '66%', '--ms': '3.5px', '--md': '5.9s', '--mdel': '-2.2s'}} />
          <span className="fit-mote" style={{'--mx': '36%', '--my': '64%', '--ms': '4px', '--md': '7.1s', '--mdel': '-4.0s'}} />
        </div>
        <span className="fit-laser-beam" />
        <span className="fit-laser-beam-right" />
        <span className="fit-laser-origin" />
        <span className="fit-crew-pin fit-pin-left" style={{'--pin-at': '.05'}}><i />Plumb &amp; Drywall</span>
        <span className="fit-crew-pin fit-pin-mid" style={{'--pin-at': '.24'}}><i />LED &amp; MEP Grid</span>
        <span className="fit-crew-pin fit-pin-right" style={{'--pin-at': '.44'}}><i />Laser Floor Level</span>
      </div>
      <ArticulatedEngineer className="fit-mid-rig" />
      <ArticulatedEngineer className="fit-lead-rig" />
      <div className="fit-scan" aria-hidden="true" />
      <div className="fit-hud">
        <div className="eyebrow" data-floor-label="">Floor 8 / Interior fit-out</div>
        <h2 id="fit-title" tabIndex={-1}>From bare shell to handover.</h2>
        <div className="fit-meta-row"><strong data-fit-stage="">01 · Structural shell</strong><span data-fit-pct="">0%</span></div>
        <i className="fit-bar" aria-hidden="true" />
        <div className="fit-stages" aria-hidden="true"><span className="active">Shell</span><span>Crew</span><span>Finish</span><span>Ready</span></div>
      </div>
      </div></section>
      <section className="wrap" id="equipment" style={{'--duration': '2.10'}} aria-labelledby="equipment-title"><div className="panel equipment">
      <div className="equip-orange-slab" aria-hidden="true" />
      <svg className="equip-blueprint-ghost" viewBox="0 0 260 280" fill="none" stroke="#101b23" strokeWidth="1.2" aria-hidden="true">
        <rect x="44" y="24" width="172" height="240" rx="10" />
        <path d="M44 54h172M44 84h172M44 114h172M44 144h172M44 174h172M44 204h172M44 234h172M98 24v240M162 24v240M20 264h220" />
      </svg>
      <div className="equip-hero">
        <div className="eyebrow">Built for the</div>
        <h2 id="equipment-title">Heavy<br />lifting<em>.</em></h2>
      </div>
      <div className="equip-tag" aria-hidden="true"><span>Hydraulic reach</span><strong>4×4 All-terrain</strong></div>
      <div className="equip-machine-stage">
        <div className="equip-shadow" aria-hidden="true" />
        <img className="equip-cutout" src="/assets/telehandler-cut.webp" alt="Forma heavy-duty orange telehandler" />
      </div>
      <div className="equip-specs">
        <div><strong>18T</strong><span>Max lift</span></div>
        <div><strong>24.7M</strong><span>Boom reach</span></div>
        <div><strong>4.2S</strong><span>Cycle time</span></div>
        <div><strong>82</strong><span>Fleet units</span></div>
      </div>
      </div></section>
      <section className="wrap" id="fleet" style={{'--duration': '1.95'}} aria-labelledby="logistics-title"><div className="panel logistics">
      <div className="fleet-orange-stripe" aria-hidden="true" />
      <div className="fleet-head">
        <h2 id="logistics-title">Own fleet.<span>Own crews.</span></h2>
        <p>Zero third-party dispatch. Every crane, loader, and heavy-haul rig runs under direct FORMA command.</p>
      </div>
      <div className="fleet-vehicle-stage">
        <div className="fleet-shadow" aria-hidden="true" />
        <img className="fleet-cutout" src="/assets/fleet-cut.webp" alt="Black and orange FORMA heavy-haul tractor trailer" />
      </div>
      <div className="fleet-ledger">
        <div className="fleet-stat"><strong data-fleet-target="38">0</strong><span>Heavy haul rigs</span></div>
        <div className="fleet-stat"><strong data-fleet-target="11">0</strong><span>Tower cranes</span></div>
        <div className="fleet-stat"><strong data-fleet-target="6">0</strong><span>Regional yards</span></div>
        <div className="fleet-stat fleet-stat-accent"><strong data-fleet-target="4812">0</strong><span>Completed lifts</span></div>
      </div>
      </div></section>
      <section className="wrap" id="scale" style={{'--duration': '1.50'}} aria-labelledby="scale-title"><div className="panel scale-scene">
      <div className="scale-ruler" aria-hidden="true" />
      <div className="scale-layout">
        <div className="scale-hero">
          <div className="eyebrow">04 · Proven track record</div>
          <div className="scale-giant" id="scale-title"><span data-scale-target="310">0</span><b>+</b></div>
          <p className="scale-caption">Steel, concrete, and civic structures delivered on schedule across commercial, industrial, and high-rise corridors.</p>
        </div>
        <div className="scale-ledger" aria-label="Selected delivered structures">
          <div className="scale-ledger-head"><span>Project</span><span>System</span><span>Scale</span><span style={{textAlign: 'right'}}>Status</span></div>
          <div className="scale-row" style={{'--row-delay': '.08'}}><strong>Meridian Tower</strong><span>14F Steel &amp; Glass</span><span>28,400 m²</span><span className="scale-status"><i aria-hidden="true" />Complete</span></div>
          <div className="scale-row" style={{'--row-delay': '.22'}}><strong>Northgate Viaduct</strong><span>Post-Tension Span</span><span>420 m deck</span><span className="scale-status"><i aria-hidden="true" />Complete</span></div>
          <div className="scale-row" style={{'--row-delay': '.36'}}><strong>Apex Logistics Hub</strong><span>Long-Span Steel</span><span>64,000 m²</span><span className="scale-status"><i aria-hidden="true" />Complete</span></div>
          <div className="scale-row" style={{'--row-delay': '.50'}}><strong>Harbor Core Tower</strong><span>Slipform Concrete</span><span>22F Core</span><span className="scale-status"><i aria-hidden="true" />Active</span></div>
        </div>
      </div>
      <div className="scale-horizon" aria-hidden="true" />
      </div></section>
      <section className="wrap" id="concrete" style={{'--duration': '1.65'}} aria-labelledby="concrete-title"><div className="panel concrete-scene">
      <div className="concrete-grid">
        <div className="concrete-wordmark">
          <h2 id="concrete-title">Con<br />crete</h2>
          <p>05 · Slipform cores &amp; post-tensioned floor slabs engineered to millimeter plumb.</p>
        </div>
        <div className="concrete-tower-frame">
          <img className="concrete-tower" src="/assets/tower-cutout.webp" alt="Completed 14-storey FORMA structural tower" />
        </div>
        <div className="concrete-specs">
          <div><span>Mix grade</span><strong>C50 / 60</strong></div>
          <div><span>Elevation</span><strong>14 Storeys</strong></div>
          <div><span>Gross area</span><strong>28,400 m²</strong></div>
          <div><span>Tolerance</span><strong>±2.0 mm</strong></div>
        </div>
      </div>
      </div></section>
      <section className="wrap" id="erection" style={{'--duration': '1.80'}} aria-labelledby="erection-title"><div className="panel engineering">
      <div className="crane" aria-hidden="true">
        <div className="erection-guide" />
        <CraneStructure />
        <div className="cable" />
        <svg className="beam-diagram" viewBox="0 0 220 210" fill="none" aria-hidden="true">
          <line x1="110" y1="8" x2="110" y2="196" stroke="#8ab8d4" strokeOpacity=".35" strokeDasharray="4 4" />
          <path d="M52 44h116v18h-48v82h48v18H52v-18h48V62H52V44Z" fill="rgba(255,101,58,.16)" stroke="#ff8b54" strokeWidth="2.5" />
          <line x1="52" y1="24" x2="168" y2="24" stroke="#ff9a68" strokeWidth="1.2" />
          <line x1="52" y1="18" x2="52" y2="30" stroke="#ff9a68" strokeWidth="1.2" />
          <line x1="168" y1="18" x2="168" y2="30" stroke="#ff9a68" strokeWidth="1.2" />
          <text x="110" y="18" textAnchor="middle" fill="#ffd0b5" fontSize="10" fontFamily="Consolas,monospace" fontWeight="700">B 280 MM</text>
          <line x1="28" y1="44" x2="28" y2="162" stroke="#ff9a68" strokeWidth="1.2" />
          <line x1="22" y1="44" x2="34" y2="44" stroke="#ff9a68" strokeWidth="1.2" />
          <line x1="22" y1="162" x2="34" y2="162" stroke="#ff9a68" strokeWidth="1.2" />
          <text x="20" y="106" textAnchor="middle" fill="#ffd0b5" fontSize="10" fontFamily="Consolas,monospace" fontWeight="700" transform="rotate(-90 20 106)">H 463 MM</text>
          <text x="110" y="186" textAnchor="middle" fill="#ff8b54" fontSize="10" fontFamily="Consolas,monospace" fontWeight="700">W460 × 113 SECTION</text>
        </svg>
      </div>
      <div className="detail-lines" aria-hidden="true"><span>01 / Jib</span><span>02 / Hoist</span><span>03 / W460 Steel section</span></div>
      <div className="engine-copy">
        <div className="eyebrow">06 · Structural engineering</div>
        <h2 id="erection-title">Steel<br />erection.</h2>
        <p>From the first rigged lift to the final high-tension bolted connection.</p>
        <ol className="lift-steps">
          <li><b>01</b> Rig the section</li>
          <li><b>02</b> Raise and align</li>
          <li><b>03</b> Secure the connection</li>
        </ol>
      </div>
      <div className="erection-ground" aria-hidden="true" />
      </div></section>
      <section className="wrap" id="contact" style={{'--duration': '1.25'}} aria-labelledby="contact-title"><div className="panel contact-scene">
      <div className="contact-truss" aria-hidden="true" />
      <div className="contact-layout">
        <div className="contact-copy">
          <h2 id="contact-title">Got<br />something<br /><span className="contact-heavy">heavy</span> to<br />raise?</h2>
          <div className="contact-actions">
            <button type="button" className="contact-btn" data-contact-trigger=""><span>Start a project</span><i aria-hidden="true">→</i></button>
            <Link className="contact-secondary-btn" href="/quote">Full Quote Form</Link>
            <Link className="contact-secondary-btn" href={currentUser ? '/workspace' : '/login'}>
              {currentUser ? 'Open Workspace' : 'Sign In'}
            </Link>
            <div className="contact-meta"><span>hello@formaconstruction.com</span><span>48h engineering response</span></div>
            <a className="contact-top-link" href="#top">Back to top ↑</a>
          </div>
          <form className="contact-brief" hidden>
            <input type="email" name="email" placeholder="Work email" required aria-label="Work email" />
            <input type="text" name="scope" placeholder="Project scope (e.g. 14F steel frame)" required aria-label="Project scope" />
            <button type="submit">Send inquiry</button>
            <span className="contact-brief-msg" role="status" aria-live="polite" />
          </form>
        </div>
        <div className="contact-hook-wrap" aria-hidden="true">
          <div className="contact-hook-rig">
            <svg className="contact-hook-svg" viewBox="0 0 260 440" fill="none">
              <defs>
                <linearGradient id="hookSteel" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#1b2a36" />
                  <stop offset="48%" stopColor="#354b5c" />
                  <stop offset="100%" stopColor="#0f1a23" />
                </linearGradient>
                <linearGradient id="blockBody" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#263846" />
                  <stop offset="100%" stopColor="#101b24" />
                </linearGradient>
                <pattern id="hazardStripes" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                  <rect width="9" height="18" fill="#ffb62e" />
                  <rect x="9" width="9" height="18" fill="#121e28" />
                </pattern>
              </defs>
              <line x1="104" y1="0" x2="104" y2="152" stroke="#182530" strokeWidth="6" />
              <line x1="104" y1="0" x2="104" y2="152" stroke="#5b7385" strokeWidth="2" strokeDasharray="6 6" />
              <line x1="156" y1="0" x2="156" y2="152" stroke="#182530" strokeWidth="6" />
              <line x1="156" y1="0" x2="156" y2="152" stroke="#5b7385" strokeWidth="2" strokeDasharray="6 6" />
              <rect x="76" y="138" width="108" height="16" rx="4" fill="#0f1b24" stroke="#4c6475" strokeWidth="1.5" />
              <path d="M68 154h124l10 38-14 78H72l-14-78 10-38Z" fill="url(#blockBody)" stroke="#4c6475" strokeWidth="2" />
              <rect x="76" y="172" width="108" height="16" rx="2" fill="url(#hazardStripes)" />
              <rect x="86" y="200" width="88" height="44" rx="4" fill="#0b151e" stroke="#394f60" strokeWidth="1.5" />
              <text x="130" y="218" textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="Arial,sans-serif" fontWeight="900" letterSpacing="2">FORMA</text>
              <text x="130" y="234" textAnchor="middle" fill="#ff7842" fontSize="9.5" fontFamily="Consolas,monospace" fontWeight="700">SWL 40T</text>
              <circle cx="80" cy="214" r="5" fill="#5e7688" stroke="#0d1720" strokeWidth="2" />
              <circle cx="180" cy="214" r="5" fill="#5e7688" stroke="#0d1720" strokeWidth="2" />
              <rect x="112" y="270" width="36" height="22" rx="4" fill="url(#hookSteel)" stroke="#556d7e" strokeWidth="1.5" />
              <rect x="120" y="292" width="20" height="26" fill="url(#hookSteel)" />
              <path d="M138 314c22 6 38 25 38 49 0 30-23 53-52 53-28 0-48-20-48-45 0-11 4-21 10-28 5-5 13-3 15 4 2 7-1 14-1 19 0 15 11 26 25 26 16 0 28-13 28-29 0-15-10-25-25-29l-6-2v-18h16Z" fill="url(#hookSteel)" stroke="#5c7689" strokeWidth="2" />
              <path d="M98 345l28-16" stroke="#ff8248" strokeWidth="4.5" strokeLinecap="round" />
            </svg>
            <span className="contact-hook-badge">Forma · Heavy Lifting Division</span>
          </div>
        </div>
      </div>
      </div></section>
      </main><div className="progress" aria-hidden="true"></div>
    </div>
  );
}
