/**
 * TutorialPage
 *
 * Runs a tutorial page from its content files, so that a new tutorial is
 * content only: a content file, an optional hotspots file and a short
 * index.html. How to write one is in framework/README.md.
 *
 * Section 0 is the opening screen (the hero). Sections 1..N come from
 * content.tutorial.sections, whose ids must run 1..N in that order.
 *
 * A section can name the stage it belongs to (stage: 'data', 'programming'
 * or 'art'). The header then shows the stage of the section on screen, and
 * the progress dots are grouped and labelled by stage.
 *
 * Needs: ContentBlockManager, HotspotManager, SectionScrollNavigator.
 * Optional: ControlPanelRenderer, MobileSwipeGestures, MobileMotionControl.
 */
class TutorialPage {
  static get DEFAULT_STAGES() {
    return [
      { id: 'data', label: 'Data' },
      { id: 'programming', label: 'Programming' },
      { id: 'art', label: 'Art' }
    ];
  }

  constructor(config = {}) {
    const content = config.content || window.TutorialContent;
    if (!content || !content.tutorial || !Array.isArray(content.tutorial.sections) || content.tutorial.sections.length === 0) {
      throw new Error('TutorialPage: content.tutorial.sections is missing or empty');
    }

    this.tutorial = content.tutorial;
    this.sections = this.tutorial.sections;
    this.sections.forEach((section, index) => {
      if (section.id !== index + 1) {
        throw new Error(`TutorialPage: section ids must run 1..N in order (found id ${section.id} at position ${index + 1})`);
      }
    });
    this.count = this.sections.length;

    this.config = Object.assign({
      hotspots: window.TutorialHotspots || null,
      // { create(hooks) -> shader, controlConfig }. Leave out for a hero with no shader.
      shader: null,
      tutorialsUrl: '../../#tutorials',
      lessonsUrl: '../../services/teaching/',
      basePath: ''
    }, config);

    this.stages = this.tutorial.stages || TutorialPage.DEFAULT_STAGES;
    this.usesStages = this.sections.some(section => section.stage);

    this.current = 0;
    this.open = false;
    this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    this.shader = null;
    this.controlPanel = null;
    this.swipeGestures = null;
    this.motionControl = null;
    this.contentManager = null;
    this.hotspotManager = null;
    this.sectionScroll = null;

    this.cleanupTimeout = null;
    this.currentTransition = null;
    this.transitionCounter = 0;
  }

  /**
   * Build the page and wait on the opening screen.
   */
  async start() {
    try {
      this.buildMarkup();
      this.exposeGlobals();

      this.contentManager = new ContentBlockManager({
        basePath: this.config.basePath,
        enableMarkdown: true,
        enableWidgets: true,
        enableSyntaxHighlighting: true
      });
      this.buildSectionShells();

      await this.initHotspots();
      await this.initHero();
      this.initMobile();

      this.buildProgressBar();
      this.updateTitle();
      this.bindKeys();

      // Mouse wheel and keyboard. The wheel scrolls the text of the current
      // section first and changes section only at its top or bottom edge.
      this.sectionScroll = new SectionScrollNavigator({
        host: document.querySelector('.tutorial-content'),
        getSection: () => this.sectionElement(this.current),
        isActive: () => this.open && !document.querySelector('.widget-fullscreen.active'),
        onNext: () => this.next(),
        onPrev: () => this.prev()
      });

      this.openFromHash();
    } catch (error) {
      console.error('The tutorial failed to start:', error);
      this.showStartError(error);
    }
    return this;
  }

  // ------------------------------------------------------------------
  // Markup
  // ------------------------------------------------------------------

  /**
   * The tutorial's own chrome: header, text area, image panel, progress
   * dots. Built here so every tutorial page gets the same one. A page that
   * already has a #tutorialContainer keeps it.
   */
  buildMarkup() {
    if (!document.getElementById('tutorialContainer')) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = `
        <div class="swipe-indicator left" id="swipeIndicatorLeft">← Previous</div>
        <div class="swipe-indicator right" id="swipeIndicatorRight">Next →</div>
        <div class="tutorial-container" id="tutorialContainer">
          <div class="tutorial-header">
            <div class="tutorial-title" id="currentSectionTitle"><span class="stage-badge" hidden></span><span class="title-text"></span></div>
            <div class="tutorial-nav">
              <button type="button" class="nav-btn" data-nav="hero" title="Back to the opening screen">Home</button>
              <button type="button" class="nav-btn" data-nav="tutorials">Tutorials</button>
              <button type="button" class="nav-btn circular" data-nav="prev" aria-label="Previous section">‹</button>
              <button type="button" class="nav-btn circular" data-nav="next" aria-label="Next section">›</button>
              <button type="button" class="nav-btn close-btn" data-nav="close" aria-label="Close the tutorial">×</button>
            </div>
          </div>
          <div class="tutorial-content">
            <div class="tutorial-scroller" id="tutorialScroller"></div>
          </div>
          <div class="static-image-container">
            <div class="image-transition-container" id="staticImageContainer">
              <div id="hotspotContainer" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none;"></div>
            </div>
          </div>
          <div class="progress-bar" id="progressBar"></div>
        </div>
        <div class="copy-notification" id="copyNotification">Copied to clipboard!</div>`;
      while (wrapper.firstElementChild) {
        document.body.appendChild(wrapper.firstElementChild);
      }
    }

    document.body.classList.toggle('show-subheadings', !!this.tutorial.showSubheadings);

    const container = document.getElementById('tutorialContainer');
    container.addEventListener('click', event => {
      const button = event.target.closest('[data-nav]');
      if (!button) return;
      switch (button.dataset.nav) {
        case 'hero': this.goTo(0); break;
        case 'tutorials': this.leave(); break;
        case 'prev': this.prev(); break;
        case 'next': this.next(); break;
        case 'close': this.closeTutorial(); break;
      }
    });

    if (this.tutorial.draft) {
      const flag = document.createElement('span');
      flag.className = 'draft-flag';
      flag.textContent = 'Draft';
      flag.title = 'This tutorial is not finished';
      const nav = container.querySelector('.tutorial-nav');
      if (nav) nav.insertBefore(flag, nav.firstChild);

      if (!document.querySelector('meta[name="robots"]')) {
        const robots = document.createElement('meta');
        robots.name = 'robots';
        robots.content = 'noindex';
        document.head.appendChild(robots);
      }
    }
  }

  /**
   * Other parts of the framework (swipe gestures, motion control, the
   * shaders) reach the page through these globals.
   */
  exposeGlobals() {
    window.tutorialPage = this;
    window.currentSection = 0;
    window.tutorialOpen = false;
    window.tutorialSectionCount = this.count;

    window.openTutorial = () => this.openTutorial();
    window.closeTutorial = () => this.closeTutorial();
    window.goToNextSection = () => this.next();
    window.goToPrevSection = () => this.prev();
    window.transitionToSection = section => this.goTo(section);
    window.goToHero = () => this.goTo(0);
    window.goToTutorialsPage = () => this.leave();
    window.hideParameterDialog = () => {
      if (this.hotspotManager) this.hotspotManager.hideAllDialogs();
    };
  }

  buildSectionShells() {
    const scroller = document.getElementById('tutorialScroller');
    if (!scroller) {
      throw new Error('TutorialPage: #tutorialScroller not found');
    }
    scroller.innerHTML = '';

    this.sections.forEach(section => {
      const element = document.createElement('div');
      element.className = 'tutorial-section';
      element.dataset.sectionId = section.id;
      if (this.hasPanel(section)) {
        element.classList.add('has-background-image');
      }
      scroller.appendChild(element);
    });
  }

  sectionElement(sectionId) {
    return document.querySelector(`.tutorial-section[data-section-id="${sectionId}"]`);
  }

  /** Does this section use the image panel under the text? */
  hasPanel(section) {
    return !!(section && section.background && (section.background.image || section.background.needed));
  }

  stageOf(section) {
    if (!section || !section.stage) return null;
    return this.stages.find(stage => stage.id === section.stage) || { id: section.stage, label: section.stage };
  }

  // ------------------------------------------------------------------
  // Set-up
  // ------------------------------------------------------------------

  async initHotspots() {
    try {
      this.hotspotManager = await HotspotManager.create({
        basePath: this.config.basePath,
        hotspotData: this.config.hotspots || { sections: [] },
        content: { tutorial: this.tutorial },
        containerSelector: '#hotspotContainer',
        enableCollisionAvoidance: true,
        enableMultiDialog: true,
        maxDialogs: 5,
        dialogOffset: { x: 10, y: 0 }
      });
    } catch (error) {
      console.error('Hotspots failed to start:', error);
      this.hotspotManager = null;
    }
  }

  /**
   * The opening screen. With a shader, the shader opens the tutorial when
   * its canvas is clicked. Without one, a click anywhere on the hero does.
   */
  async initHero() {
    const hero = document.getElementById('heroSection');
    const shaderConfig = this.config.shader;
    if (!this.open) document.documentElement.classList.add('on-hero');

    if (shaderConfig && typeof shaderConfig.create === 'function') {
      this.shader = shaderConfig.create({
        onTutorialOpen: () => this.openTutorial(),
        getTutorialState: () => this.open
      });
      await this.shader.init();

      if (shaderConfig.controlConfig && typeof ControlPanelRenderer !== 'undefined') {
        try {
          this.controlPanel = new ControlPanelRenderer(this.shader, shaderConfig.controlConfig, {
            containerId: 'controls-panel',
            settingsButtonId: 'settings-toggle'
          });
          this.controlPanel.renderWithSettingsButton();
        } catch (error) {
          console.error('The control panel failed to start:', error);
        }
      }
    } else if (hero) {
      // With a finger, only the Start button opens the tutorial: a touch on
      // the background is for playing with it.
      let lastPointer = 'mouse';
      hero.addEventListener('pointerdown', event => { lastPointer = event.pointerType || 'mouse'; }, { passive: true });
      hero.addEventListener('click', event => {
        if (event.target.closest('a, button, [data-leave-tutorial]')) return;
        if (lastPointer === 'touch' || lastPointer === 'pen') return;
        this.openTutorial();
      });
    }

    // A finger dragged on the opening screen must not scroll or bounce the
    // page. Sliders and settings panels keep their own touch.
    if (hero) {
      hero.addEventListener('touchmove', event => {
        if (!window.matchMedia('(min-height: 480px)').matches) return;
        if (event.target.closest('input, select, textarea, .ascii-settings, .truchet-settings, .controls-panel')) return;
        if (event.cancelable) event.preventDefault();
      }, { passive: false });
    }

    document.querySelectorAll('[data-start-tutorial]').forEach(element => {
      element.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        this.openTutorial();
      });
    });

    document.querySelectorAll('[data-leave-tutorial]').forEach(element => {
      element.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        this.leave();
      });
    });
  }

  initMobile() {
    const mobileButton = document.getElementById('mobileTutorialBtn');
    const startButton = document.getElementById('mobileStartBtn');

    if (!this.isMobile) {
      if (mobileButton) mobileButton.style.display = 'none';
      return;
    }

    if (typeof MobileSwipeGestures !== 'undefined') {
      try {
        this.swipeGestures = new MobileSwipeGestures();
      } catch (error) {
        console.warn('Swipe gestures failed to start:', error);
      }
    }

    if (this.shader && typeof MobileMotionControl !== 'undefined') {
      try {
        this.motionControl = new MobileMotionControl(this.shader);
        window.mobileMotionControl = this.motionControl;
      } catch (error) {
        console.warn('Motion control failed to start:', error);
      }
    }

    if (mobileButton && startButton) {
      this.showMobileButton(true);
      startButton.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        this.openTutorial();
      });
    }
  }

  showMobileButton(show) {
    const mobileButton = document.getElementById('mobileTutorialBtn');
    if (!mobileButton) return;
    if (show) mobileButton.style.display = 'block';
    mobileButton.style.opacity = show ? '1' : '0';
    mobileButton.style.visibility = show ? 'visible' : 'hidden';
    mobileButton.style.pointerEvents = show ? 'auto' : 'none';
  }

  bindKeys() {
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        document.querySelectorAll('.widget-fullscreen.active').forEach(modal => {
          modal.classList.remove('active');
        });
        if (this.hotspotManager) {
          this.hotspotManager.hideAllDialogs();
        }
        return;
      }

      // The settings cog is a div; let the keyboard press it too. Listened
      // for on the document because the control panel swaps the cog for a
      // copy of itself when it starts up.
      if (event.key === 'Enter' || event.key === ' ') {
        const cog = event.target.closest ? event.target.closest('#settings-toggle') : null;
        if (cog) {
          event.preventDefault();
          cog.click();
        }
      }
    });

    window.addEventListener('beforeunload', () => {
      [this.swipeGestures, this.motionControl, this.shader, this.contentManager, this.hotspotManager, this.controlPanel, this.sectionScroll]
        .forEach(part => {
          if (part && typeof part.destroy === 'function') part.destroy();
        });
    });
  }

  // ------------------------------------------------------------------
  // Moving around
  // ------------------------------------------------------------------

  openTutorial() {
    this.clearCleanup();
    this.showMobileButton(false);
    if (this.current === 0) {
      this.goTo(1);
    }
  }

  closeTutorial() {
    this.clearCleanup();
    if (this.hotspotManager) {
      this.hotspotManager.clearHotspots();
    }
    if (this.isMobile) {
      this.showMobileButton(true);
    }
    this.goTo(0);
  }

  /** Both return whether there was a section to go to. */
  next() {
    if (this.current < this.count) {
      this.goTo(this.current + 1);
      return true;
    }
    return false;
  }

  prev() {
    if (this.current > 1) {
      this.goTo(this.current - 1);
      return true;
    }
    return false;
  }

  /** Leave for the list of tutorials, or for the page the reader came from. */
  leave() {
    let cameFromThisSite = false;
    try {
      cameFromThisSite = !!document.referrer && new URL(document.referrer).origin === window.location.origin;
    } catch (error) {
      cameFromThisSite = false;
    }
    if (cameFromThisSite && window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = this.config.tutorialsUrl;
    }
  }

  async goTo(newSection) {
    newSection = Math.max(0, Math.min(this.count, Math.round(Number(newSection) || 0)));
    if (newSection === this.current) return;

    this.current = newSection;
    window.currentSection = newSection;

    this.updateTitle();
    this.updateView();
    this.updateHash();

    // A newly shown section starts at the top
    if (this.sectionScroll) {
      this.sectionScroll.sectionChanged();
    }

    if (newSection > 0) {
      await this.renderSection(newSection);
      if (this.current !== newSection) return; // moved on while this one was rendering
      if (this.sectionScroll) {
        this.sectionScroll.sectionChanged({ resetScroll: false });
      }
      this.showSectionImage(newSection);
    }
  }

  /** #section-5 in the address opens the tutorial at section 5. */
  openFromHash() {
    const match = /^#section-(\d+)$/.exec(window.location.hash);
    if (!match) return;
    const wanted = parseInt(match[1], 10);
    if (wanted >= 1 && wanted <= this.count) {
      this.showMobileButton(false);
      this.goTo(wanted);
    }
  }

  updateHash() {
    if (!window.history || !window.history.replaceState) return;
    const base = window.location.pathname + window.location.search;
    window.history.replaceState(null, '', this.current > 0 ? `${base}#section-${this.current}` : base);
  }

  updateView() {
    const scroller = document.getElementById('tutorialScroller');
    const container = document.getElementById('tutorialContainer');
    const progressBar = document.getElementById('progressBar');
    // Looked up each time: the control panel replaces the cog with a copy.
    const settingsToggle = document.getElementById('settings-toggle');
    const onHero = this.current === 0;

    this.open = !onHero;
    window.tutorialOpen = this.open;
    document.body.classList.toggle('tutorial-open', this.open);
    // The opening screen is locked to the screen: see "on-hero" in the styles.
    document.documentElement.classList.toggle('on-hero', !this.open);

    if (container) container.classList.toggle('active', this.open);
    if (progressBar) progressBar.style.display = this.open ? 'flex' : 'none';

    if (settingsToggle) {
      settingsToggle.style.display = onHero ? 'flex' : 'none';
      settingsToggle.style.opacity = onHero ? '1' : '0';
      settingsToggle.style.visibility = onHero ? 'visible' : 'hidden';
      settingsToggle.style.pointerEvents = onHero ? 'auto' : 'none';
    }

    if (onHero) {
      if (this.isMobile) this.showMobileButton(true);
      if (this.motionControl && this.isMobile) this.motionControl.enable();
      if (this.hotspotManager) this.hotspotManager.clearHotspots();
    } else {
      this.showMobileButton(false);
      if (this.motionControl && this.isMobile) this.motionControl.disable();
      if (scroller) {
        scroller.style.transform = `translateX(${(this.current - 1) * -100}vw)`;
      }
    }

    this.updateProgress();
  }

  updateTitle() {
    const titleElement = document.getElementById('currentSectionTitle');
    if (!titleElement) return;

    const section = this.sections[this.current - 1] || null;
    const text = section ? section.title : (this.tutorial.title || '');
    const textElement = titleElement.querySelector('.title-text');
    if (textElement) {
      textElement.textContent = text;
    } else {
      titleElement.textContent = text;
    }

    const badge = titleElement.querySelector('.stage-badge');
    if (badge) {
      const stage = this.stageOf(section);
      badge.hidden = !stage;
      if (stage) {
        badge.textContent = stage.label;
        badge.dataset.stage = stage.id;
      }
    }
  }

  // ------------------------------------------------------------------
  // Progress dots
  // ------------------------------------------------------------------

  buildProgressBar() {
    const progressBar = document.getElementById('progressBar');
    if (!progressBar) return;
    progressBar.innerHTML = '';

    let lastStage = null;
    this.sections.forEach(section => {
      const stage = this.stageOf(section);
      const stageId = stage ? stage.id : null;

      if (this.usesStages && stage && stageId !== lastStage) {
        const label = document.createElement('span');
        label.className = 'progress-stage';
        label.dataset.stage = stageId;
        label.textContent = stage.label;
        progressBar.appendChild(label);
      }
      lastStage = stageId;

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'progress-dot';
      if (stageId) dot.dataset.stage = stageId;
      dot.title = `${section.id}. ${section.title}`;
      dot.setAttribute('aria-label', `Section ${section.id}: ${section.title}`);
      dot.addEventListener('click', () => this.goTo(section.id));
      progressBar.appendChild(dot);
    });

    this.updateProgress();
  }

  updateProgress() {
    document.querySelectorAll('#progressBar .progress-dot').forEach((dot, index) => {
      const isCurrent = index + 1 === this.current;
      dot.classList.toggle('active', isCurrent);
      if (isCurrent) {
        dot.setAttribute('aria-current', 'step');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
    document.querySelectorAll('#progressBar .progress-stage').forEach(label => {
      const section = this.sections[this.current - 1];
      label.classList.toggle('current', !!section && section.stage === label.dataset.stage);
    });
  }

  // ------------------------------------------------------------------
  // Section text
  // ------------------------------------------------------------------

  async renderSection(sectionId) {
    const element = this.sectionElement(sectionId);
    const section = this.sections[sectionId - 1];
    if (!element || !section) return;

    try {
      await this.contentManager.renderSection(section, element);
      if (this.hasPanel(section)) {
        element.classList.add('has-background-image');
      }
      if (sectionId === this.count && this.tutorial.ending !== false) {
        element.appendChild(this.buildEnding());
      }
    } catch (error) {
      console.error(`Section ${sectionId} failed to render:`, error);
      element.innerHTML = `
        <div style="color: #ff6b6b; padding: 2rem; text-align: center;">
          <p>This section did not load: ${error.message}</p>
        </div>`;
    }
  }

  /**
   * What the reader sees after the last section. A tutorial can supply its
   * own as tutorial.ending (an HTML string), or switch it off with false.
   */
  buildEnding() {
    const ending = document.createElement('div');
    ending.className = 'tutorial-ending';

    if (typeof this.tutorial.ending === 'string') {
      ending.innerHTML = this.tutorial.ending;
      return ending;
    }

    ending.innerHTML = `
      <p><strong>That is the last section.</strong> Stuck on something in it, or on a project of your own? A one-to-one lesson is an hour on a video call, working on your file.</p>
      <p class="ending-links">
        <a href="${this.config.lessonsUrl}">Lessons</a>
        <a href="${this.config.tutorialsUrl}">More tutorials</a>
        <button type="button" data-goto="1">Back to the first section</button>
      </p>`;
    const restart = ending.querySelector('[data-goto]');
    if (restart) restart.addEventListener('click', () => this.goTo(1));
    return ending;
  }

  // ------------------------------------------------------------------
  // The image panel under the text
  // ------------------------------------------------------------------

  clearCleanup() {
    if (this.cleanupTimeout) {
      clearTimeout(this.cleanupTimeout);
      this.cleanupTimeout = null;
    }
  }

  showSectionImage(sectionId) {
    const section = this.sections[sectionId - 1];
    const imageContainer = document.getElementById('staticImageContainer');
    if (!section || !imageContainer) return;

    const panel = imageContainer.closest('.static-image-container');
    const usesPanel = this.hasPanel(section);
    if (panel) panel.classList.toggle('is-empty', !usesPanel);

    if (this.currentTransition) {
      this.currentTransition.cancelled = true;
    }
    this.clearCleanup();

    if (!usesPanel) {
      imageContainer.querySelectorAll('.tutorial-image').forEach(image => image.remove());
      if (this.hotspotManager) this.hotspotManager.clearHotspots();
      this.currentTransition = null;
      return;
    }

    const background = section.background;
    const offset = (background.transition && background.transition.offset) || { x: 0, y: 0 };
    const transitionId = ++this.transitionCounter;
    const transition = { id: transitionId, cancelled: false };
    this.currentTransition = transition;

    const existing = imageContainer.querySelectorAll('.tutorial-image');
    const currentImage = existing.length > 0 ? existing[existing.length - 1] : null;

    let newImage;
    if (background.image) {
      newImage = document.createElement('img');
      newImage.className = 'tutorial-image';
      newImage.alt = background.alt || `TouchDesigner network for section ${section.id}: ${section.title}`;
      if (background.aspectRatio) {
        newImage.style.aspectRatio = background.aspectRatio.replace(':', '/');
      }
      newImage.src = background.image;
    } else {
      // A draft section says what picture it still needs.
      newImage = document.createElement('div');
      newImage.className = 'tutorial-image tutorial-image-needed';
      const label = document.createElement('p');
      label.textContent = background.needed;
      newImage.appendChild(label);
    }
    newImage.dataset.transitionId = transitionId;
    newImage.style.transform = `translate(${offset.x * 100}%, ${offset.y * 100}%)`;
    newImage.style.opacity = '0';
    newImage.style.zIndex = '10';
    if (currentImage) {
      currentImage.style.zIndex = '5';
    }
    imageContainer.appendChild(newImage);

    const stale = () => transition.cancelled || this.currentTransition !== transition;

    const run = () => {
      if (stale()) {
        newImage.remove();
        return;
      }

      if (this.hotspotManager) {
        this.hotspotManager.updateHotspots(sectionId);
      }

      setTimeout(() => {
        if (stale()) {
          newImage.remove();
          return;
        }

        newImage.style.opacity = '1';
        newImage.style.transform = 'translate(0, 0)';

        if (currentImage && currentImage.parentNode === imageContainer) {
          if (offset.x !== 0 || offset.y !== 0) {
            currentImage.style.transform = `translate(${-offset.x * 100}%, ${-offset.y * 100}%)`;
          }
          currentImage.style.opacity = '0';
        }

        this.cleanupTimeout = setTimeout(() => {
          if (this.currentTransition === transition) {
            imageContainer.querySelectorAll('.tutorial-image').forEach(image => {
              if (image !== newImage) image.remove();
            });
            this.currentTransition = null;
          }
          this.cleanupTimeout = null;
        }, 850);
      }, 10);
    };

    if (newImage.tagName !== 'IMG' || newImage.complete) {
      run();
    } else {
      newImage.onload = run;
      newImage.onerror = () => {
        console.error('Failed to load image:', background.image);
        if (this.currentTransition === transition) {
          newImage.remove();
          this.currentTransition = null;
        }
      };
    }
  }

  // ------------------------------------------------------------------

  showStartError(error) {
    const hero = document.getElementById('heroSection') || document.body;
    const box = document.createElement('div');
    box.style.cssText = 'position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(160, 0, 0, 0.9); color: white; padding: 1.5rem 2rem; border-radius: 10px; text-align: center; z-index: 9999; max-width: 90vw;';
    const message = document.createElement('p');
    message.textContent = `This tutorial did not load: ${error.message}`;
    const reload = document.createElement('button');
    reload.type = 'button';
    reload.textContent = 'Reload the page';
    reload.style.cssText = 'margin-top: 1rem; padding: 0.5rem 1rem; background: white; color: black; border: none; border-radius: 5px; cursor: pointer;';
    reload.addEventListener('click', event => {
      event.stopPropagation();
      window.location.reload();
    });
    box.appendChild(message);
    box.appendChild(reload);
    hero.appendChild(box);
  }
}

if (typeof window !== 'undefined') {
  window.TutorialPage = TutorialPage;
}
