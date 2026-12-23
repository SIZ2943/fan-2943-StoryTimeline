(() => {
  const screen = document.querySelector("main");
  const viewport = screen.querySelector(".timeline-viewport");
  const timeline = viewport.querySelector(".timeline");
  const nameColumn = timeline.querySelector(".timeline-names");
  const blueTrack = timeline.querySelector(".timeline-track.timeline--blue");
  const yellowTrack = timeline.querySelector(".timeline-track.timeline--yellow");
  const timelineStyle = getComputedStyle(timeline);
  const initialLastPosition = Number(timelineStyle.getPropertyValue("--initial-major-intervals")) + 1;
  const minorDivisions = Number(timelineStyle.getPropertyValue("--minor-divisions"));
  const majorStep = parseFloat(timelineStyle.getPropertyValue("--major-step"));
  const pinRadius = parseFloat(timelineStyle.getPropertyValue("--event-pin-size")) / 2;
  const songRadius = parseFloat(timelineStyle.getPropertyValue("--song-marker-size")) / 2;
  const storyURL = new URL(location.href);
  const story = storyURL.searchParams.get("story") === "2nd" ? "2nd" : "1st";
  const otherStory = story === "1st" ? "2nd" : "1st";
  const perspectiveNames = story === "2nd" ? { yuma: "치하루", rino: "테루나" } : { yuma: "유마", rino: "리노" };
  const published = JSON.parse(document.querySelector("#published-timeline").textContent);
  const defaultBranchStart = 16;
  const branchReturnRate = -1.3;
  const editorShortcut = "294329432943";
  const draftId = published?.id ?? location.pathname.replace(/\/index\.html$/, "/");
  const storyViewKey = `tsukuyomi-timeline-story-view:${draftId}:${story}`;
  const { ui, content: localizedContent, letter } = JSON.parse(document.querySelector("#timeline-localization").textContent);
  const uiTranslations = new Map(ui.map(([ko, en, ja]) => [ko, { en, ja }]));
  const contentKey = text => text.replace(/\s+/g, "");
  const contentTranslations = new Map(localizedContent.map(([ko, en, ja]) => [contentKey(ko), { en, ja }]));
  const letterTranslations = new Map(letter.map(([ko, en, ja]) => [ko, { en, ja }]));
  const letterParagraphs = [...letterSheet.querySelectorAll(".timeline-letter-page p")]
    .map(node => ({ node, source: node.textContent }));
  const languageButtons = screen.querySelectorAll("[data-timeline-language]");
  const supportedLanguages = Array.from(languageButtons, button => button.dataset.timelineLanguage);
  const languageStorageKey = "tsukuyomi-timeline-language";
  const noticesDialog = document.querySelector("#timeline-notices-dialog");
  const noticesButton = document.querySelector("#open-timeline-notices");
  const lastUpdatedDate = screen.querySelector(".timeline-updated time");
  let language = initialLanguage();
  const interfaceBindings = collectInterfaceBindings();
  timelineUiText = uiText;
  const editorToolbar = document.querySelector("#timeline-editor");
  const editorStyle = document.querySelector("#timeline-editor-style");
  const editorScript = document.currentScript;

  const addButtons = {
    marker: document.querySelector("#add-marker"),
    time: document.querySelector("#add-time"),
    divider: document.querySelector("#add-divider"),
    quote: document.querySelector("#add-quote"),
    trackColor: document.querySelector("#add-track-color"),
    trackEnd: document.querySelector("#add-track-end")
  };
  const entryNames = {
    marker: "마커", unknownSong: "시점 불명 곡", time: "시간 정보", divider: "구분선", quote: "글귀",
    trackColor: "기준선 색", trackEnd: "기준선 종료"
  };
  const placementHints = {
    marker: "마커를 놓을 위치를 클릭하세요. 위쪽은 {upper}, 아래쪽은 {lower}입니다.",
    time: "두 막대 사이에서 시간 정보를 표시할 위치를 클릭하세요.",
    divider: "세로 구분선을 놓을 위치를 클릭하세요.",
    quote: "글귀를 놓을 위치를 클릭하세요.",
    trackColor: "기준선 색이 바뀔 위치를 클릭하세요. 편집 중에는 기준선 위 색상 표시를 눌러 수정할 수 있어요.",
    trackEnd: "두 기준선을 함께 끝낼 위치를 클릭하세요. END를 눌러 종료점을 수정하거나 삭제할 수 있어요."
  };
  const exportButton = document.querySelector("#export-timeline");
  const addBranchButton = document.querySelector("#add-branch");
  const returnToMain = document.querySelector("#return-main-route");
  const editBranchButton = document.querySelector("#edit-branch");
  const editMainFooterButton = document.querySelector("#edit-main-footer");
  const mainFooterDialog = document.querySelector("#main-footer-dialog");
  const mainFooterForm = document.querySelector("#main-footer-form");
  const mainFooterInput = mainFooterForm.elements.namedItem("footerTitle");
  const branchCaptionDialog = document.querySelector("#branch-caption-dialog");
  const branchCaptionForm = document.querySelector("#branch-caption-form");
  const branchCaptionInput = branchCaptionForm.elements.namedItem("caption");
  const branchFooterInput = branchCaptionForm.elements.namedItem("footerTitle");
  const branchArrowSideInput = branchCaptionForm.elements.namedItem("arrowSide");
  const branchStartHelp = document.querySelector("#branch-start-help");
  const branchStartInput = branchCaptionForm.elements.namedItem("start");
  const branchDialogTitle = document.querySelector("#branch-caption-title");
  const insertSlotButton = document.querySelector("#insert-slot");
  const insertSlotDialog = document.querySelector("#insert-slot-dialog");
  const insertSlotForm = document.querySelector("#insert-slot-form");
  const insertAfterInput = insertSlotForm.elements.namedItem("after");
  const status = document.querySelector("#editor-status");
  const dialog = document.querySelector("#marker-dialog");
  const dialogTitle = document.querySelector("#marker-dialog-title");
  const form = document.querySelector("#marker-form");
  const titleField = document.querySelector("#entry-title-field");
  const titleLabel = document.querySelector("#entry-title-label");
  const positionLabel = document.querySelector("#entry-position-label");
  const markerOptions = document.querySelector("#marker-options");
  const kindField = document.querySelector("#marker-kind-field");
  const perspectiveLabel = document.querySelector("#entry-perspective-label");
  const trackColorField = document.querySelector("#track-color-field");
  const trackColorInput = form.elements.namedItem("trackColor");
  const saveButton = document.querySelector("#save-entry");
  const formatting = document.querySelector("#marker-formatting");
  const formatButtons = formatting.querySelectorAll("[data-format]");
  const fontSelect = document.querySelector("#marker-font");
  const titleInput = document.querySelector("#marker-title");
  const labelTitleInput = form.elements.namedItem("labelTitle");
  const captionInput = form.elements.namedItem("caption");
  const captionField = document.querySelector("#marker-caption-field");
  const detailsInput = document.querySelector("#marker-details");
  const detailsField = document.querySelector("#marker-detail-field");
  const evidenceInput = document.querySelector("#marker-evidence");
  const evidenceField = document.querySelector("#marker-evidence-field");
  const noteInput = document.querySelector("#marker-note");
  const noteField = document.querySelector("#marker-note-field");
  const richFields = [titleInput, detailsInput, evidenceInput, noteInput];
  const perspectiveInput = form.elements.namedItem("perspective");
  const kindInput = form.elements.namedItem("kind");
  const startInput = form.elements.namedItem("start");
  const startField = startInput.closest("label");
  const quoteYInput = form.elements.namedItem("quoteY");
  const quoteYField = document.querySelector("#quote-height-field");
  const quoteSizeFields = document.querySelector("#quote-size-fields");
  const quoteSizeInputs = {
    width: form.elements.namedItem("quoteWidth"),
    height: form.elements.namedItem("quoteHeight")
  };
  const quoteError = document.querySelector("#quote-error");
  const endInput = form.elements.namedItem("end");
  const endField = document.querySelector("#marker-end-field");
  const endPositionLabel = document.querySelector("#entry-end-position-label");
  const rangeFillInput = form.elements.namedItem("rangeFilled");
  const rangeFillField = document.querySelector("#marker-range-fill-field");
  const branchOverlapInput = form.elements.namedItem("branchOverlap");
  const branchOverlapField = document.querySelector("#marker-branch-overlap-field");
  const displayOptions = document.querySelector("#marker-display-options");
  const letterInput = form.elements.namedItem("letter");
  const hideConnectorInput = form.elements.namedItem("hideConnector");
  const visualOnlyInput = form.elements.namedItem("visualOnly");
  const songOptions = document.querySelector("#song-options");
  const songImageInput = form.elements.namedItem("songImage");
  const songImagePreview = document.querySelector("#song-image-preview");
  const songPreviewImage = songImagePreview.querySelector("img");
  const songBorderInput = form.elements.namedItem("songBorderColor");
  const songLayerInput = form.elements.namedItem("songLayer");
  const songLayerField = songLayerInput.closest("label");
  const songLayerHelp = document.querySelector("#song-layer-help");
  const resetSongBorderButton = document.querySelector("#reset-song-border");
  const cancelButton = document.querySelector("#cancel-marker");
  const removeButton = document.querySelector("#remove-marker");
  const fontFamilies = new Map([["Noto Sans KR", "sans"], ["Noto Serif KR", "serif"]]);
  const richTags = new Map(Object.entries({
    B: "strong", STRONG: "strong", I: "em", EM: "em", U: "u", S: "s", STRIKE: "s",
    FONT: "span", SPAN: "span", DIV: "div", P: "div", BR: "br"
  }));
  const richStyles = {
    fontWeight: /^(normal|bold|[1-9]00)$/,
    fontStyle: /^(normal|italic|oblique)$/,
    textDecorationLine: /^(none|underline( line-through)?|line-through( underline)?)$/
  };

  const storedDraft = readDraft(story);
  const draft = readPublishedStory(story) ?? storedDraft ?? normalizeDraft({ markers: [] }, story);
  const entries = {
    marker: draft.markers, unknownSong: draft.unknownSongs, time: draft.timeLabels, divider: draft.dividers,
    quote: draft.quotes, trackColor: draft.trackColors, trackEnd: draft.trackEnds
  };
  let mainFooterTitle = draft.footerTitle;
  let branches = draft.branches;
  const storyView = readStoryView();
  const rememberedBranchIndex = storyView?.branchIndex;
  const restoredBranchIndex = Number.isInteger(rememberedBranchIndex) && branches[rememberedBranchIndex]
    ? rememberedBranchIndex : null;
  let activeBranchIndex = restoredBranchIndex;
  let lastPosition = draft.lastPosition;
  let storyUpdatedOn = draft.updatedOn;
  let savedStoryContent = JSON.stringify(storyData(story));
  let editorEnabled = false;
  let keypadInput = "";
  let placing = null;
  let editing = null;
  let richSelection = null;
  let cameraOnBranch = false;
  let mainRouteBranchAnchor = Number.isFinite(storyView?.mainRouteBranchAnchor)
    ? Math.max(0, Math.min(1, storyView.mainRouteBranchAnchor)) : 0.5;
  let branchTransition = null;

  applyInterfaceLanguage(language);
  applyStoryDetails();
  showLatestUpdate(lastUpdatedDate, draft.updatedOn, storedDraft?.updatedOn, readDraft(otherStory)?.updatedOn);
  updatePositionLimits();
  renderEntries(screen);
  if (storyView) {
    viewport.scrollTo({ left: storyView.left, top: storyView.top, behavior: "instant" });
    const branch = branches[activeBranchIndex];
    cameraOnBranch = Boolean(branch && (branch.arrowSide === "below" || isCameraPastBranch(branch)));
    alignTimelineNames();
  } else {
    centerTimelineCamera(false, "instant");
  }
  window.addEventListener("pagehide", rememberStoryView);
  setupStoryTransition();
  noticesButton.addEventListener("click", () => {
    hideEventTooltip();
    noticesDialog.showModal();
  });
  if (isFirstNoticeVisit()) noticesDialog.showModal();
  window.addEventListener("resize", () => refreshTimelineLabels());
  document.fonts.addEventListener("loadingdone", () => {
    refreshTimelineLabels(!storyView || activeBranchIndex !== restoredBranchIndex);
  });
  viewport.addEventListener("scroll", followTimelineRoute, { passive: true });
  for (const button of languageButtons) {
    button.addEventListener("click", () => {
      const selected = button.dataset.timelineLanguage;
      try {
        localStorage.setItem(languageStorageKey, selected);
      } catch {
        // The current page keeps the selection for this visit.
      }
      if (selected === language) return;
      language = selected;
      hideEventTooltip();
      applyInterfaceLanguage(language);
      applyStoryDetails();
      renderEntries(screen, editorEnabled);
      showStatus(placementHints[placing] ?? "");
    });
  }

  document.addEventListener("keydown", event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (exportButton.disabled || event.target.closest?.("dialog[open], input, textarea, select, [contenteditable]")) {
      keypadInput = "";
      return;
    }
    const digit = /^Numpad([0-9])$/.exec(event.code)?.[1];
    keypadInput = digit ? (keypadInput + digit).slice(-editorShortcut.length) : "";
    if (keypadInput !== editorShortcut) return;

    keypadInput = "";
    event.preventDefault();
    if (editorEnabled) {
      showReadOnlyTimeline();
      viewport.focus({ preventScroll: true });
      return;
    }
    const saved = readDraft(story);
    if (saved) {
      entries.marker = saved.markers;
      entries.unknownSong = saved.unknownSongs;
      entries.time = saved.timeLabels;
      entries.divider = saved.dividers;
      entries.quote = saved.quotes;
      entries.trackColor = saved.trackColors;
      entries.trackEnd = saved.trackEnds;
      mainFooterTitle = saved.footerTitle;
      branches = saved.branches;
      if (!branches[activeBranchIndex]) activeBranchIndex = null;
      lastPosition = saved.lastPosition;
      storyUpdatedOn = saved.updatedOn;
      savedStoryContent = JSON.stringify(storyData(story));
      showLatestUpdate(lastUpdatedDate, storyUpdatedOn);
      updatePositionLimits();
    }
    editorEnabled = true;
    editorToolbar.hidden = false;
    renderEntries(screen, true);
  });

  for (const [type, button] of Object.entries(addButtons)) {
    button.addEventListener("click", () => {
      if (exportButton.disabled) return;
      setPlacing(placing === type ? null : type);
      if (placing) viewport.focus({ preventScroll: true });
    });
  }

  timeline.querySelector(".timeline-branches").addEventListener("click", event => {
    const arrow = event.target.closest(".timeline-branch-arrow");
    if (arrow) switchRoute(Number(arrow.dataset.branchIndex));
  });
  returnToMain.addEventListener("click", () => switchRoute(null));
  editMainFooterButton.addEventListener("click", () => {
    if (!editorEnabled || exportButton.disabled || activeBranchIndex !== null) return;
    setPlacing(null);
    hideEventTooltip();
    mainFooterInput.value = mainFooterTitle;
    mainFooterDialog.showModal();
  });
  document.querySelector("#cancel-main-footer").addEventListener("click", () => mainFooterDialog.close());
  mainFooterForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!editorEnabled || exportButton.disabled || activeBranchIndex !== null) return;
    mainFooterTitle = mainFooterInput.value.trim();
    mainFooterDialog.close();
    renderEntries(screen, true);
    writeDraft();
  });
  addBranchButton.addEventListener("click", openBranchDialog);
  editBranchButton.addEventListener("click", openBranchDialog);
  document.querySelector("#cancel-branch-caption").addEventListener("click", () => branchCaptionDialog.close());
  branchCaptionForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!editorEnabled || exportButton.disabled) return;
    const start = branchStartInput.valueAsNumber;
    if (!Number.isFinite(start) || start < 1 || start > lastPosition) return;
    const caption = branchCaptionInput.value.trim();
    const footerTitle = branchFooterInput.value.trim();
    const arrowSide = branchArrowSideInput.value;
    const branch = branches[activeBranchIndex];
    if (branch) {
      const moved = branch.start !== start;
      const changedSide = branch.arrowSide !== arrowSide;
      branch.start = start;
      branch.caption = caption;
      branch.footerTitle = footerTitle;
      branch.arrowSide = arrowSide;
      branchCaptionDialog.close();
      updatePositionLimits();
      renderEntries(screen, true);
      if (moved) revealBranchStart(start);
      if (changedSide) {
        cameraOnBranch = true;
        alignTimelineNames();
        centerTimelineCamera(true);
      }
    } else {
      branches.push(normalizeBranch({ start, caption, footerTitle, arrowSide }, lastPosition));
      branchCaptionDialog.close();
      switchRoute(branches.length - 1);
    }
    writeDraft();
  });

  insertSlotButton.addEventListener("click", () => {
    if (!editorEnabled || exportButton.disabled) return;
    setPlacing(null);
    hideEventTooltip();
    insertSlotForm.reset();
    insertSlotDialog.showModal();
  });

  document.querySelector("#cancel-insert-slot").addEventListener("click", () => insertSlotDialog.close());
  insertSlotForm.addEventListener("submit", event => {
    event.preventDefault();
    const after = insertAfterInput.valueAsNumber;
    if (!editorEnabled || !Number.isInteger(after) || after < 1 || after >= lastPosition) return;

    insertTimelineSlot(after);
    insertSlotDialog.close();
    renderEntries(screen, true);
    writeDraft();
  });

  viewport.addEventListener("pointerdown", event => {
    if (placing && event.pointerType === "mouse") event.preventDefault();
  });

  screen.addEventListener("click", event => {
    if (!editorEnabled || exportButton.disabled) return;
    const songArea = event.target.closest(".unknown-songs-area");
    if (songArea) {
      const button = event.target.closest("[data-entry-type='unknownSong'], .unknown-songs-add");
      if (button) {
        const index = button.hasAttribute("data-entry-index") ? Number(button.dataset.entryIndex) : null;
        openEntryDialog("unknownSong", entries.unknownSong[index] ?? { song: true }, index);
        editing.songArea = songArea;
      }
      return;
    }
    if (!viewport.contains(event.target)) return;
    if (!placing) {
      const button = event.target.closest("[data-entry-index]");
      if (button) {
        const type = button.dataset.entryType;
        const index = Number(button.dataset.entryIndex);
        openEntryDialog(type, editableEntries(type)[index], index);
      }
      return;
    }

    const track = blueTrack.getBoundingClientRect();
    const visible = viewport.getBoundingClientRect();
    const left = Math.max(track.left, nameColumn.getBoundingClientRect().right);
    const branch = branches[activeBranchIndex];
    const right = xAtPosition(track, lastPosition + (branch ? 1 / minorDivisions : 0));
    if (event.clientX < left || event.clientX > Math.min(right, visible.right) ||
        event.clientY >= visible.top + viewport.clientHeight) {
      return;
    }

    if (placing === "quote") {
      openEntryDialog("quote", quoteAt(event.clientX, event.clientY, track));
      return;
    }

    let middle = (track.bottom + yellowTrack.getBoundingClientRect().top) / 2;
    if (branch && event.clientX >= xAtPosition(track, branch.start)) {
      middle += blueTrack.querySelector(".timeline-track-rail--after").getBoundingClientRect().top - track.top;
    }
    openEntryDialog(placing, {
      perspective: event.clientY < middle ? "yuma" : "rino",
      start: positionAt(event.clientX, track)
    });
  });

  viewport.addEventListener("keydown", event => {
    if (!placing) return;
    if (event.key === "Escape") {
      const button = addButtons[placing];
      setPlacing(null);
      button.focus();
    } else if (event.key === "Enter" && event.target === viewport) {
      event.preventDefault();
      const visible = viewport.getBoundingClientRect();
      const track = blueTrack.getBoundingClientRect();
      const x = visible.left + visible.width / 2;
      const y = visible.top + visible.height / 2;
      openEntryDialog(placing, placing === "quote" ? quoteAt(x, y, track) :
        { perspective: "yuma", start: positionAt(x, track) });
    }
  });

  kindInput.addEventListener("change", updateMarkerFields);
  perspectiveInput.addEventListener("change", () => {
    if (kindInput.value === "song") updateSongBorder();
  });
  songBorderInput.addEventListener("input", () => {
    editing.songBorderColor = songBorderInput.value;
    updateSongBorder();
  });
  resetSongBorderButton.addEventListener("click", () => {
    editing.songBorderColor = "";
    updateSongBorder();
    songBorderInput.focus();
  });
  songImageInput.addEventListener("change", async () => {
    const edit = editing;
    const file = songImageInput.files[0];
    songImageInput.setCustomValidity("");
    const request = file ? prepareSongImage(file) : null;
    edit.songImageRequest = request;
    saveButton.disabled = Boolean(request);
    if (!request) return;

    try {
      const image = await request;
      if (dialog.open && editing === edit && edit.songImageRequest === request) {
        edit.songImage = image;
        showSongImagePreview(image);
      }
    } catch {
      if (dialog.open && editing === edit && edit.songImageRequest === request) {
        songImageInput.setCustomValidity(uiText("이미지를 열 수 없어요. PNG, JPG 또는 WebP 파일을 선택해 주세요."));
        if (!songImageInput.disabled) songImageInput.reportValidity();
      }
    } finally {
      if (editing === edit && edit.songImageRequest === request) {
        edit.songImageRequest = null;
        saveButton.disabled = false;
      }
    }
  });
  document.querySelector("#remove-song-image").addEventListener("click", () => {
    editing.songImage = "";
    editing.songImageRequest = null;
    songImageInput.value = "";
    songImageInput.setCustomValidity("");
    saveButton.disabled = false;
    showSongImagePreview("");
  });
  document.addEventListener("selectionchange", rememberRichSelection);
  for (const button of formatButtons) {
    button.addEventListener("pointerdown", event => event.preventDefault());
    button.addEventListener("click", () => applyRichFormat(button.dataset.format));
  }
  fontSelect.addEventListener("change", () => applyRichFormat("fontName", fontSelect.value));
  for (const field of richFields) {
    field.addEventListener("paste", event => {
      event.preventDefault();
      document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
    });
    field.addEventListener("drop", event => event.preventDefault());
  }
  form.addEventListener("input", () => {
    startInput.setCustomValidity("");
    endInput.setCustomValidity("");
    labelTitleInput.setCustomValidity("");
    songLayerInput.setCustomValidity("");
    quoteError.hidden = true;
  });
  cancelButton.addEventListener("click", () => dialog.close());

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (saveButton.disabled) return;
    const { type, index } = editing;
    const unknownSong = type === "unknownSong";
    const marker = type === "marker" || unknownSong;
    const quote = type === "quote";
    const group = editableEntries(type);
    const entry = unknownSong ? {} : { start: startInput.valueAsNumber };
    if (type === "trackEnd") {
      group[0] = entry;
      finishEdit();
      return;
    }
    if (type === "trackColor") {
      entry.perspective = perspectiveInput.value;
      entry.color = trackColorInput.value;
      if (group.some((change, otherIndex) => otherIndex !== index &&
        change.perspective === entry.perspective && change.start === entry.start)) {
        startInput.setCustomValidity(uiText("이 위치에 이미 색상 변경점이 있어요. 기준선의 색상 표시를 눌러 수정하세요."));
        startInput.reportValidity();
        return;
      }
    } else if (quote) {
      entry.title = titleInput.innerText.trim();
      if (!entry.title) {
        quoteError.hidden = false;
        titleInput.focus();
        return;
      }
      entry.titleMarkup = saveRichText(titleInput);
      entry.y = quoteYInput.valueAsNumber;
      for (const [dimension, input] of Object.entries(quoteSizeInputs)) {
        if (input.value !== "") entry[dimension] = input.valueAsNumber;
      }
    } else {
      entry.title = (marker ? titleInput.innerText : labelTitleInput.value).trim();
      if (!marker && !entry.title) {
        labelTitleInput.setCustomValidity(uiText(type === "divider" ? "구분선 문구를 입력하세요." : "표시할 시간 정보를 입력하세요."));
        labelTitleInput.reportValidity();
        return;
      }
    }

    if (marker) {
      entry.perspective = perspectiveInput.value;
      if (!letterInput.disabled && letterInput.checked) entry.letter = true;
      if (hideConnectorInput.checked) entry.hideConnector = true;
      if (visualOnlyInput.checked) entry.visualOnly = true;
      const caption = captionInput.value.trim();
      if (caption) entry.caption = caption;
      entry.details = detailsInput.innerText.trim();
      entry.evidence = evidenceInput.innerText.trim();
      entry.note = noteInput.innerText.trim();
      entry.titleMarkup = saveRichText(titleInput);
      entry.detailsMarkup = saveRichText(detailsInput);
      entry.evidenceMarkup = saveRichText(evidenceInput);
      entry.noteMarkup = saveRichText(noteInput);
    }
    if (marker && kindInput.value === "song") {
      entry.song = true;
      if (editing.songImage) entry.songImage = editing.songImage;
      if (editing.songBorderColor) entry.songBorderColor = editing.songBorderColor;
      if (!songLayerInput.disabled && songLayerInput.value !== "") {
        const layer = songLayerInput.valueAsNumber;
        if (!isSongLayer(layer)) {
          songLayerInput.setCustomValidity(uiText("1 이상의 정수로 층을 입력해 주세요."));
          songLayerInput.reportValidity();
          return;
        }
        entry.songLayer = layer;
      }
    } else if (marker && !endInput.disabled) {
      const between = kindInput.value === "between";
      entry.end = endInput.valueAsNumber;
      if (!(entry.end > entry.start)) {
        endInput.setCustomValidity(uiText(between
          ? "뒤 사건 위치는 앞 사건 위치보다 뒤에 있어야 합니다."
          : "종료 위치는 시작 위치보다 뒤에 있어야 합니다."));
        endInput.reportValidity();
        return;
      }
      if (between) entry.between = true;
      else entry.rangeFilled = rangeFillInput.checked;
      if (!branchOverlapInput.disabled && branchOverlapInput.value !== "hide") {
        entry.branchOverlap = branchOverlapInput.value;
      }
    }

    if (index === null) group.push(entry);
    else group[index] = entry;
    finishEdit();
  });

  removeButton.addEventListener("click", () => {
    const { type, index } = editing;
    if (index === null) return;
    editableEntries(type).splice(index, 1);
    finishEdit();
  });

  exportButton.addEventListener("click", async () => {
    if (!editorEnabled || exportButton.disabled) return;
    exportButton.disabled = true;
    setPlacing(null);
    showStatus("완성본을 준비하고 있어요.");

    try {
      const [css, js] = await Promise.all([
        editorAssetText(editorStyle, editorStyle.href),
        editorAssetText(editorScript, editorScript.src)
      ]);
      hideEventTooltip();
      applyInterfaceLanguage("ko");
      const page = document.documentElement.cloneNode(true);
      applyInterfaceLanguage(language);
      page.lang = "ko";
      const style = document.createElement("style");
      style.id = editorStyle.id;
      style.textContent = css;
      page.querySelector("#timeline-editor-style").replaceWith(style);
      const script = document.createElement("script");
      script.id = editorScript.id;
      script.textContent = js.replace(/<\/script/gi, "<\\/script");
      page.querySelector("#timeline-editor-script").replaceWith(script);

      const currentStory = storyData(story);
      const otherStoryData = storyData(otherStory);
      const updatedOn = contentUpdateDate(JSON.stringify(currentStory));
      const data = {
        id: crypto.randomUUID?.() ?? String(Date.now()),
        stories: { [story]: { ...currentStory, updatedOn }, [otherStory]: otherStoryData }
      };
      showLatestUpdate(page.querySelector(".timeline-updated time"), updatedOn, otherStoryData.updatedOn);
      page.querySelector("#published-timeline").textContent = JSON.stringify(data).replace(/</g, "\\u003c");
      page.querySelector("#timeline-editor").hidden = true;
      page.querySelector("#export-timeline").disabled = false;
      page.querySelectorAll("dialog[open]").forEach(dialog => dialog.removeAttribute("open"));
      page.querySelectorAll(".marker-rich-text").forEach(field => field.replaceChildren());
      page.querySelectorAll('[name="caption"], [name="footerTitle"]').forEach(field => { field.value = ""; });
      const finalSongPreview = page.querySelector("#song-image-preview");
      finalSongPreview.hidden = true;
      finalSongPreview.style.removeProperty("--song-marker-border");
      finalSongPreview.querySelector("img").removeAttribute("src");
      const finalStatus = page.querySelector("#editor-status");
      finalStatus.hidden = true;
      finalStatus.textContent = "";
      const finalScreen = page.querySelector("main");
      finalScreen.classList.remove("is-placing", "is-panning");
      finalScreen.querySelectorAll("details.timeline-guide").forEach(guide => { guide.open = false; });
      renderEntries(finalScreen);

      const file = new Blob(["<!doctype html>\n", page.outerHTML], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(file);
      const downloadLink = document.createElement("a");
      downloadLink.href = url;
      downloadLink.download = "index.html";
      document.body.append(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);

      showLatestUpdate(lastUpdatedDate, updatedOn, otherStoryData.updatedOn);
      writeDraft(data.stories);
      showReadOnlyTimeline();
    } catch {
      showStatus("완성본을 저장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      exportButton.disabled = false;
    }
  });

  async function editorAssetText(element, url) {
    if (!url) return element.textContent;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Unable to load a timeline editor asset.");
    return response.text();
  }

  function uiText(source, values = {}, locale = language) {
    const translated = uiTranslations.get(source)?.[locale] ?? source;
    return translated.replace(/\{(\w+)\}/g, (token, name) => values[name] ?? token);
  }

  function initialLanguage() {
    try {
      const saved = localStorage.getItem(languageStorageKey);
      if (supportedLanguages.includes(saved)) return saved;
    } catch {
      // Use the browser preference when a saved language is unavailable.
    }

    const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
    return preferences.map(locale => locale.toLowerCase().split("-")[0])
      .find(locale => supportedLanguages.includes(locale)) ?? "ko";
  }

  function isFirstNoticeVisit() {
    const sitePath = storyURL.pathname.replace(/\/index\.html$/, "/");
    const key = `tsukuyomi-timeline-notices-seen:${sitePath}`;
    try {
      if (localStorage.getItem(key) === "1") return false;
      localStorage.setItem(key, "1");
    } catch {
      // The notice can still open when browser storage is unavailable.
    }
    return true;
  }

  function contentText(source = "") {
    if (language === "ko" || !source) return source;
    return contentTranslations.get(contentKey(source))?.[language] ?? uiText(source);
  }

  function collectInterfaceBindings() {
    const bindings = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement?.closest("script, style, [data-timeline-language], .timeline-letter-sheet")) continue;
      const key = node.data.trim();
      if (uiTranslations.has(key)) bindings.push({ node, key, source: node.data });
    }
    for (const node of document.querySelectorAll("[aria-label], [title], [placeholder], [alt]")) {
      for (const attribute of ["aria-label", "title", "placeholder", "alt"]) {
        const source = node.getAttribute(attribute);
        if (uiTranslations.has(source)) bindings.push({ node, key: source, attribute });
      }
    }
    return bindings;
  }

  function applyInterfaceLanguage(locale) {
    document.documentElement.lang = locale;
    document.title = uiText("츠쿠요미 Timeline", {}, locale);
    letterSheet.lang = locale;
    for (const { node, source } of letterParagraphs) {
      node.textContent = letterTranslations.get(source)?.[locale] ?? source;
    }
    for (const { node, key, source, attribute } of interfaceBindings) {
      const translation = uiText(key, {}, locale);
      if (attribute) node.setAttribute(attribute, translation);
      else node.data = source.replace(key, () => translation);
    }
    for (const button of languageButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.timelineLanguage === locale));
    }
  }

  function readStoryView() {
    try {
      const view = JSON.parse(sessionStorage.getItem(storyViewKey));
      if (Number.isFinite(view?.left) && Number.isFinite(view?.top)) return view;
    } catch {
      // The first-view position also works without browser storage.
    }
    return null;
  }

  function rememberStoryView() {
    try {
      sessionStorage.setItem(storyViewKey, JSON.stringify({
        left: viewport.scrollLeft,
        top: viewport.scrollTop,
        branchIndex: activeBranchIndex,
        mainRouteBranchAnchor
      }));
    } catch {
      // Switching stories still works without browser storage.
    }
  }

  function setupStoryTransition() {
    if (typeof viewport.animate !== "function") return;

    const controls = screen.querySelector(".story-switch");
    const surfaces = [screen.querySelector("#timeline-title"), viewport];
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const transitionKey = `tsukuyomi-timeline-story-transition:${storyURL.pathname}`;
    let leaving = [];

    try {
      const arrival = sessionStorage.getItem(transitionKey);
      sessionStorage.removeItem(transitionKey);
      if (arrival === story && !reducedMotion.matches) {
        const offset = story === "2nd" ? 16 : -16;
        for (const surface of surfaces) {
          surface.animate([
            { opacity: 0, transform: `translateX(${offset}px)` },
            { opacity: 1, transform: "translateX(0)" }
          ], { duration: 260, easing: "ease-out" });
        }
      }
    } catch {
      // Story links still work with browser storage disabled.
    }

    controls.addEventListener("click", async event => {
      const link = event.target.closest("a[data-story]");
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (leaving.length) {
        event.preventDefault();
        return;
      }

      const nextStory = link.dataset.story;
      if (nextStory === story || reducedMotion.matches) return;
      const arrivalURL = link.href;
      try {
        sessionStorage.setItem(transitionKey, nextStory);
      } catch {
        return;
      }

      event.preventDefault();
      hideEventTooltip();
      const offset = nextStory === "2nd" ? -16 : 16;
      leaving = surfaces.map(surface => surface.animate([
        { opacity: 1, transform: "translateX(0)" },
        { opacity: 0, transform: `translateX(${offset}px)` }
      ], { duration: 130, easing: "ease-in", fill: "forwards" }));
      await Promise.allSettled(leaving.map(animation => animation.finished));
      location.assign(arrivalURL);
    });

    window.addEventListener("pageshow", event => {
      if (!event.persisted) return;
      leaving.forEach(animation => animation.cancel());
      leaving = [];
    });
  }

  function applyStoryDetails() {
    screen.classList.toggle("story--second", story === "2nd");
    screen.querySelector("#timeline-story-edition").textContent = story;
    screen.querySelector("#timeline-story-subtitle").textContent = contentText(story === "2nd"
      ? "그것을 우리는 신이라 불러" : "누군가의 심장이 될 수 있다면");
    for (const link of screen.querySelectorAll(".story-switch [data-story]")) {
      const url = new URL(storyURL);
      if (link.dataset.story === "2nd") url.searchParams.set("story", "2nd");
      else url.searchParams.delete("story");
      link.href = url;
      if (link.dataset.story === story) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    for (const [perspective, name] of Object.entries(perspectiveNames)) {
      const localizedName = contentText(name);
      nameColumn.querySelector(`[data-perspective="${perspective}"]`).textContent = localizedName;
      timeline.querySelector(`.timeline-events[role="group"][data-perspective="${perspective}"]`)
        .setAttribute("aria-label", uiText("{name} 시점 사건", { name: localizedName }));
      perspectiveInput.querySelector(`option[value="${perspective}"]`).textContent = localizedName;
    }
    branchArrowSideInput.options[0].textContent = uiText("{name} 기준선 위", { name: contentText(perspectiveNames.yuma) });
    branchArrowSideInput.options[1].textContent = uiText("{name} 기준선 아래", { name: contentText(perspectiveNames.rino) });
  }

  function draftStorageKey(edition) {
    return "tsukuyomi-timeline-draft:" + draftId + (edition === "2nd" ? ":2nd" : "");
  }

  function readPublishedStory(edition) {
    const saved = published?.stories?.[edition] ?? (edition === "1st" ? published : null);
    return normalizeDraft(saved, edition);
  }

  function readDraft(edition) {
    try {
      return normalizeDraft(JSON.parse(localStorage.getItem(draftStorageKey(edition))), edition);
    } catch {
      // 편집은 저장소를 사용할 수 없는 브라우저에서도 가능합니다.
      return null;
    }
  }

  function normalizeDraft(saved, edition) {
    if (!Array.isArray(saved?.markers)) return null;
    const limit = Number.isSafeInteger(saved.lastPosition)
      ? Math.max(initialLastPosition, saved.lastPosition)
      : initialLastPosition;
    return {
      markers: saved.markers.filter(marker => validMarker(marker, limit)),
      unknownSongs: Array.isArray(saved.unknownSongs) ? saved.unknownSongs.filter(song =>
        song?.song === true && (song.perspective === "yuma" || song.perspective === "rino")) : [],
      timeLabels: Array.isArray(saved.timeLabels) ? saved.timeLabels.filter(label => validTextLabel(label, limit)) : [],
      dividers: Array.isArray(saved.dividers) ? saved.dividers.filter(label => validTextLabel(label, limit))
        : edition === "1st" ? [{ title: "여기부턴 연도 대신 나이 또는 학년으로 표시해요.", start: 4 }] : [],
      quotes: Array.isArray(saved.quotes) ? saved.quotes.filter(quote => validQuote(quote, limit)) : [],
      trackColors: Array.isArray(saved.trackColors) ? saved.trackColors.filter(change => validTrackColor(change, limit)) : [],
      trackEnds: normalizeTrackEnds(saved.trackEnds, limit),
      footerTitle: typeof saved.footerTitle === "string" ? saved.footerTitle.trim() : "",
      branches: Array.isArray(saved.branches)
        ? saved.branches.map(branch => normalizeBranch(branch, limit))
        : edition === "1st" ? [normalizeBranch(saved.branch, limit)] : [],
      lastPosition: limit,
      updatedOn: typeof saved.updatedOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(saved.updatedOn) ? saved.updatedOn : "",
      finalized: saved.finalized === true
    };
  }

  function storyData(edition) {
    if (edition !== story) {
      return readDraft(edition) ?? readPublishedStory(edition) ?? normalizeDraft({ markers: [] }, edition);
    }
    return {
      markers: entries.marker,
      unknownSongs: entries.unknownSong,
      timeLabels: entries.time,
      dividers: entries.divider,
      quotes: entries.quote,
      trackColors: entries.trackColor,
      trackEnds: entries.trackEnd,
      footerTitle: mainFooterTitle,
      branches,
      lastPosition
    };
  }

  function contentUpdateDate(snapshot) {
    if (snapshot === savedStoryContent) return storyUpdatedOn;
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
  }

  function showLatestUpdate(label, ...dates) {
    const latest = dates.reduce((current, date) => date && date > current ? date : current, label.dateTime);
    label.dateTime = latest;
    label.textContent = latest;
  }

  function writeDraft(finalizedStories) {
    const content = storyData(story);
    const snapshot = JSON.stringify(content);
    const updatedOn = finalizedStories ? finalizedStories[story].updatedOn : contentUpdateDate(snapshot);
    const finalized = Boolean(finalizedStories);
    try {
      localStorage.setItem(draftStorageKey(story), JSON.stringify({ ...content, updatedOn, finalized }));
      savedStoryContent = snapshot;
      storyUpdatedOn = updatedOn;
      showLatestUpdate(lastUpdatedDate, updatedOn);
      if (finalized) {
        localStorage.setItem(draftStorageKey(otherStory), JSON.stringify({ ...finalizedStories[otherStory], finalized }));
      }
    } catch {
      showStatus("이 브라우저에서는 초안을 임시 저장할 수 없습니다.");
    }
  }

  function normalizeBranch(saved, limit) {
    const start = Number.isFinite(saved?.start) && saved.start >= 1 && saved.start <= limit
      ? saved.start : defaultBranchStart;
    const caption = typeof saved?.caption === "string" ? saved.caption.trim() : "";
    const footerTitle = typeof saved?.footerTitle === "string" ? saved.footerTitle.trim() : "";
    const arrowSide = saved?.arrowSide === "below" ? "below" : "above";
    const validators = {
      marker: validMarker, time: validTextLabel, divider: validTextLabel, quote: validQuote,
      trackColor: validTrackColor
    };
    const groups = {};
    for (const [type, validate] of Object.entries(validators)) {
      const group = saved?.entries?.[type];
      groups[type] = Array.isArray(group) ? group.filter(entry => validate(entry, limit)) : [];
    }
    groups.trackEnd = normalizeTrackEnds(saved?.entries?.trackEnd, limit);
    return { start, caption, footerTitle, arrowSide, entries: groups };
  }

  function normalizeTrackEnds(saved, limit) {
    if (!Array.isArray(saved)) return [];
    // Use the later endpoint from drafts that stored one endpoint per track.
    const start = saved.reduce((latest, end) => validPosition(end?.start, limit) ? Math.max(latest, end.start) : latest, 0);
    return start ? [{ start }] : [];
  }

  function validMarker(marker, limit) {
    if (!marker || (marker.perspective !== "yuma" && marker.perspective !== "rino")) return false;
    const { start, end = start } = marker;
    return Number.isFinite(start) && Number.isFinite(end) && start >= 1 && end >= start && end <= limit;
  }

  function validTextLabel(label, limit) {
    return label && typeof label.title === "string" && label.title.trim() &&
      Number.isFinite(label.start) && label.start >= 1 && label.start <= limit;
  }

  function validQuote(quote, limit) {
    return validTextLabel(quote, limit) && Number.isFinite(quote.y);
  }

  function quoteSize(entry, dimension) {
    const value = entry[dimension];
    return Number.isSafeInteger(value) && value >= Number(quoteSizeInputs[dimension].min) ? value : undefined;
  }

  function validTrackColor(change, limit) {
    return change && (change.perspective === "yuma" || change.perspective === "rino") &&
      validPosition(change.start, limit) && isHexColor(change.color);
  }

  function validPosition(start, limit) {
    return Number.isFinite(start) && start >= 1 && start <= limit;
  }

  function insertTimelineSlot(after) {
    for (const route of [entries, ...branches.map(branch => branch.entries)]) {
      for (const group of Object.values(route)) {
        for (const entry of group) {
          if (entry.start > after) entry.start += 1;
          if (entry.end > after) entry.end += 1;
        }
      }
    }
    for (const branch of branches) {
      if (branch.start > after) branch.start += 1;
    }
    lastPosition += 1;
    updatePositionLimits();
  }

  function updatePositionLimits() {
    startInput.min = endInput.min = branches[activeBranchIndex]?.start ?? 1;
    startInput.max = lastPosition;
    endInput.max = lastPosition;
    insertAfterInput.max = lastPosition - 1;
  }

  function openBranchDialog() {
    if (!editorEnabled || exportButton.disabled) return;
    const branch = branches[activeBranchIndex];
    setPlacing(null);
    hideEventTooltip();
    branchCaptionForm.reset();
    branchDialogTitle.textContent = uiText(branch ? "분기 수정" : "분기 추가");
    branchStartHelp.hidden = !branch;
    branchStartInput.max = lastPosition;
    branchStartInput.value = branch?.start ?? "";
    branchCaptionInput.value = branch?.caption ?? "";
    branchFooterInput.value = branch?.footerTitle ?? "";
    branchArrowSideInput.value = branch?.arrowSide ?? "above";
    branchCaptionDialog.showModal();
    branchStartInput.focus();
  }

  async function switchRoute(index) {
    if (exportButton.disabled || (index !== null && !branches[index])) return;
    const previousIndex = activeBranchIndex;
    const returning = index === null && previousIndex !== null;
    const animate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fadeOnReturn = returning && animate;
    let restoreBranchAnchor = returning;
    if (fadeOnReturn) {
      if (branchTransition?.returning) return;
      setPlacing(null);
      hideEventTooltip();
      const branch = branches[previousIndex];
      const transition = branchTransition ?? playBranchTransition(branch, true);
      if (!transition.returning) {
        transition.returning = true;
        for (const animation of transition.animations) animation.updatePlaybackRate(branchReturnRate);
      }
      const targetLeft = horizontalCameraTarget(branch, mainRouteBranchAnchor);
      animateReturnCamera(transition, targetLeft);
      await transition.finished;
      if (activeBranchIndex !== previousIndex) return;
      restoreBranchAnchor = branchTransition === transition;
      if (restoreBranchAnchor) {
        cancelAnimationFrame(transition.cameraFrame);
        viewport.scrollTo({ left: targetLeft, top: timelineCameraTarget(false, true), behavior: "instant" });
        transition.scrollLeft = viewport.scrollLeft;
      }
    }

    if (fadeOnReturn && typeof document.startViewTransition === "function") {
      document.startViewTransition(() => applyRouteSwitch(index, previousIndex, animate, restoreBranchAnchor));
      return;
    }
    const previousBackground = fadeOnReturn
      ? getComputedStyle(timeline).getPropertyValue("--branch-background-tint").trim() : "";
    applyRouteSwitch(index, previousIndex, animate, restoreBranchAnchor);
    if (fadeOnReturn) {
      timeline.animate([
        { opacity: 0.55, backgroundColor: previousBackground },
        { opacity: 1, backgroundColor: "#fff" }
      ], { duration: 240, easing: "ease-out" });
    }
  }

  function applyRouteSwitch(index, previousIndex, animate, restoreBranchAnchor) {
    const destination = branches[index];
    const previousTrackColors = destination && animate
      ? [blueTrack, yellowTrack].map(track => track.style.getPropertyValue("--track-colors")) : [];
    const previousTrack = blueTrack.getBoundingClientRect();
    const previousScrollLeft = viewport.scrollLeft;
    if (destination && previousIndex === null) {
      const { left, right } = timelineHorizontalBounds();
      mainRouteBranchAnchor = Math.max(0, Math.min(1, (xAtPosition(previousTrack, destination.start) - left) / (right - left)));
    }
    activeBranchIndex = index;
    cameraOnBranch = false;
    setPlacing(null);
    updatePositionLimits();
    renderEntries(screen, editorEnabled);
    if (destination) {
      const track = blueTrack.getBoundingClientRect();
      viewport.scrollTo({
        left: previousScrollLeft,
        top: viewport.scrollTop + track.top - previousTrack.top,
        behavior: "instant"
      });
      const horizontalAnchor = isRinoBranch(destination) ? 1 / 12 : 0.38;
      const targetLeft = horizontalCameraTarget(destination, horizontalAnchor);
      const targetTop = timelineCameraTarget(true, false, targetLeft);
      cameraOnBranch = true;
      if (animate) {
        const transition = playBranchTransition(destination, false, targetLeft);
        fadeOutMainRouteColors(transition, previousTrackColors);
        animateBranchCamera(transition, targetLeft, targetTop,
          () => transition.animations[0].currentTime / transition.cameraDuration);
      } else {
        viewport.scrollTo({ left: targetLeft, top: targetTop, behavior: "instant" });
      }
    } else {
      viewport.scrollTo({
        left: restoreBranchAnchor ? horizontalCameraTarget(branches[previousIndex], mainRouteBranchAnchor) : undefined,
        top: timelineCameraTarget(false),
        behavior: "instant"
      });
    }
    alignTimelineNames();
    const nextControl = index === null
      ? timeline.querySelector(`.timeline-branch-arrow[data-branch-index="${previousIndex}"]`)
      : returnToMain;
    nextControl?.focus({ preventScroll: true });
  }

  function fadeOutMainRouteColors(transition, previousTrackColors) {
    const rails = timeline.querySelectorAll(".timeline-track-rail--inactive");
    for (const [index, rail] of rails.entries()) {
      if (previousTrackColors[index]) rail.style.setProperty("--main-rail-colors", previousTrackColors[index]);
    }
    transition.mainRouteFade = timeline.animate([
      { "--main-route-muted": "0" },
      { "--main-route-muted": "1" }
    ], { duration: 220, easing: "ease-out", fill: "backwards" });
  }

  function revealBranchStart(start) {
    const track = blueTrack.getBoundingClientRect();
    const position = xAtPosition(track, start);
    const left = nameColumn.getBoundingClientRect().right;
    const right = viewport.getBoundingClientRect().left + viewport.clientWidth;
    if (position < left || position > right) {
      viewport.scrollLeft += position - (left + right) / 2;
    }
  }

  function xAtPosition(track, start) {
    return track.left + (start - 1) * track.width / (lastPosition - 1);
  }

  function timelineHorizontalBounds() {
    return {
      left: nameColumn.getBoundingClientRect().right,
      right: viewport.getBoundingClientRect().left + viewport.clientWidth
    };
  }

  function horizontalCameraTarget(branch, anchorFraction) {
    const { left, right } = timelineHorizontalBounds();
    const anchor = left + (right - left) * anchorFraction;
    const branchX = xAtPosition(blueTrack.getBoundingClientRect(), branch.start);
    return Math.max(0, Math.min(viewport.scrollWidth - viewport.clientWidth, viewport.scrollLeft + branchX - anchor));
  }

  function alignTimelineNames() {
    const branch = branches[activeBranchIndex];
    const atBranch = branch && xAtPosition(blueTrack.getBoundingClientRect(), branch.start) <=
      nameColumn.getBoundingClientRect().right;
    nameColumn.classList.toggle("timeline-after-branch", Boolean(atBranch));
  }

  function followTimelineRoute() {
    const transition = branchTransition;
    if (transition && viewport.scrollLeft !== transition.scrollLeft) stopBranchTransition();
    alignTimelineNames();
    const branch = branches[activeBranchIndex];
    if (branchTransition || transition?.returning || !branch || branch.arrowSide === "below") return;
    const afterBranch = isCameraPastBranch(branch);
    if (cameraOnBranch === afterBranch) return;
    cameraOnBranch = afterBranch;
    centerTimelineCamera(afterBranch);
  }

  function isCameraPastBranch(branch) {
    const view = viewport.getBoundingClientRect();
    const left = nameColumn.getBoundingClientRect().right;
    const center = (left + view.left + viewport.clientWidth) / 2;
    const branchX = xAtPosition(blueTrack.getBoundingClientRect(), branch.start + 1 / minorDivisions);
    const atRightEdge = viewport.scrollLeft >= viewport.scrollWidth - viewport.clientWidth - 1;
    return branchX <= center || atRightEdge;
  }

  function centerTimelineCamera(afterBranch, behavior = "smooth") {
    viewport.scrollTo({
      top: timelineCameraTarget(afterBranch),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : behavior
    });
  }

  function timelineCameraTarget(afterBranch, returningToMain = false, targetLeft = viewport.scrollLeft) {
    const selector = afterBranch ? ".timeline-track-rail--after" : ".timeline-track-rail--before";
    const upper = blueTrack.querySelector(selector).getBoundingClientRect();
    const lowerRail = yellowTrack.querySelector(selector);
    const lower = lowerRail.getBoundingClientRect();
    const view = viewport.getBoundingClientRect();
    const center = (upper.top + lower.bottom) / 2;
    const height = viewport.clientHeight;
    let cameraAnchor = height * (afterBranch ? 0.375 : 0.5);
    if (returningToMain || activeBranchIndex === null) {
      cameraAnchor -= parseFloat(getComputedStyle(timeline).getPropertyValue("--main-route-bottom-padding")) / 2;
    }
    const branch = branches[activeBranchIndex];
    if (afterBranch && branch?.arrowSide === "below") {
      const trackHalfHeight = lower.bottom - center;
      const rinoBranch = isRinoBranch(branch);
      const anchor = height * (rinoBranch ? 0.675 : 0.36);
      const bottomLimit = rinoBranch
        ? rinoBranchCameraLimit(view, center, lower.bottom, targetLeft - viewport.scrollLeft)
        : height - parseFloat(getComputedStyle(lowerRail).scrollMarginBlockEnd) - trackHalfHeight;
      cameraAnchor = Math.max(trackHalfHeight + 28, Math.min(anchor, bottomLimit));
    }
    return viewport.scrollTop + center - (view.top + cameraAnchor);
  }

  function animateReturnCamera(transition, targetLeft) {
    const animation = transition.animations[0];
    const startTime = animation.currentTime;
    if (transition.cameraFrame) cancelAnimationFrame(transition.cameraFrame);
    if (startTime) {
      animateBranchCamera(transition, targetLeft, timelineCameraTarget(false, true),
        () => 1 - animation.currentTime / startTime);
    }
  }

  function animateBranchCamera(transition, targetLeft, targetTop, getProgress) {
    const fromLeft = viewport.scrollLeft;
    const fromTop = viewport.scrollTop;
    let previousTop = fromTop;
    const step = () => {
      if (viewport.scrollLeft !== transition.scrollLeft || viewport.scrollTop !== previousTop) {
        stopBranchTransition();
        return;
      }
      const progress = Math.max(0, Math.min(1, getProgress()));
      const eased = progress * progress * (3 - 2 * progress);
      viewport.scrollTo({
        left: fromLeft + (targetLeft - fromLeft) * eased,
        top: fromTop + (targetTop - fromTop) * eased,
        behavior: "instant"
      });
      transition.scrollLeft = viewport.scrollLeft;
      previousTop = viewport.scrollTop;
      if (progress < 1) transition.cameraFrame = requestAnimationFrame(step);
    };
    transition.cameraFrame = requestAnimationFrame(step);
  }

  function isRinoBranch(branch) {
    return story === "1st" && branch?.arrowSide === "below";
  }

  function rinoBranchCameraLimit(view, center, lowerRailBottom, scrollDelta) {
    const left = nameColumn.getBoundingClientRect().right + scrollDelta;
    const right = view.left + viewport.clientWidth + scrollDelta;
    let lowest = lowerRailBottom;
    for (const marker of timeline.querySelectorAll('.timeline-events[data-perspective="rino"] > .timeline-event.timeline-after-branch')) {
      const bounds = marker.getBoundingClientRect();
      const caption = marker.querySelector(".timeline-event-caption")?.getBoundingClientRect();
      if (bounds.right >= left && bounds.left <= right) lowest = Math.max(lowest, bounds.bottom);
      if (caption && caption.right >= left && caption.left <= right) lowest = Math.max(lowest, caption.bottom);
    }
    const footer = screen.querySelector("#timeline-route-title");
    const bottom = view.top + viewport.clientHeight;
    const visibleBottom = footer.hidden ? bottom - 24 : Math.min(bottom - 24, footer.getBoundingClientRect().top - 8);
    return visibleBottom - view.top - (lowest - center);
  }

  function keepLowerRouteInView() {
    if (!branchTransition && cameraOnBranch && branches[activeBranchIndex]?.arrowSide === "below") {
      centerTimelineCamera(true, "instant");
    }
  }

  function playBranchTransition(branch, returning = false, targetLeft = viewport.scrollLeft) {
    const bridgeDuration = 90;
    const bendDuration = 320;
    const railDuration = 500;
    const detailDuration = 210;
    const railDelay = bridgeDuration + bendDuration;
    const detailDelay = railDelay + railDuration;
    const totalDuration = detailDelay + detailDuration;
    const transition = {
      scrollLeft: viewport.scrollLeft,
      cameraDuration: railDelay + railDuration / 2,
      animations: [],
      returning
    };
    branchTransition = transition;
    const play = (element, keyframes, duration, delay = 0, easing = "ease-out") => {
      const animation = element.animate(keyframes, {
        duration, delay, endDelay: totalDuration - delay - duration, easing, fill: "both"
      });
      if (returning) {
        animation.playbackRate = branchReturnRate;
        animation.currentTime = totalDuration;
        animation.play();
      }
      transition.animations.push(animation);
    };
    const below = branch.arrowSide === "below";
    const right = viewport.getBoundingClientRect().left + viewport.clientWidth + targetLeft - viewport.scrollLeft;

    for (const track of [blueTrack, yellowTrack]) {
      const early = track.dataset.perspective === (below ? "rino" : "yuma");
      const bend = track.querySelector(".timeline-track-bend");
      const bridge = track.querySelector(".timeline-track-transition");
      const rail = track.querySelector(".timeline-track-rail--after");
      play(bend, [{ clipPath: "inset(100% -1px 0)" }, { clipPath: "inset(0 -1px)" }],
        bendDuration, early ? 0 : bridgeDuration, "linear");
      play(bridge, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
        bridgeDuration, early ? bendDuration : 0, "linear");

      const bounds = rail.getBoundingClientRect();
      const split = (branch.start - 1) * bounds.width / (lastPosition - 1);
      const disconnected = timeline.classList.contains("timeline--disconnected-branch");
      const left = early || disconnected ? split : Math.max(split, bend.getBoundingClientRect().right - bounds.left);
      const endInset = (parseFloat(timeline.style.getPropertyValue("--branch-end-inset")) || 0) / 100 * bounds.width;
      const rightInset = Math.max(endInset, bounds.width - Math.max(left, right - bounds.left));
      play(rail, [
        { clipPath: `inset(-16px ${bounds.width - left}px -16px ${left}px)` },
        { clipPath: `inset(-16px ${rightInset}px -16px ${left}px)` }
      ], railDuration, railDelay);
    }

    const details = screen.querySelectorAll(
      ".timeline-after-branch:not(.timeline-names, .timeline-reference-with-time), .timeline-branch-connector, #timeline-route-title:not([hidden])"
    );
    for (const item of details) {
      play(item, [
        { opacity: 0, visibility: "hidden" },
        { opacity: getComputedStyle(item).opacity, visibility: "visible" }
      ], detailDuration, detailDelay);
    }

    transition.finished = Promise.allSettled(transition.animations.map(animation => animation.finished)).then(() => {
      if (branchTransition === transition && !transition.returning) stopBranchTransition();
    });
    return transition;
  }

  function stopBranchTransition() {
    if (!branchTransition) return;
    const { animations, cameraFrame, mainRouteFade } = branchTransition;
    branchTransition = null;
    if (cameraFrame) cancelAnimationFrame(cameraFrame);
    for (const animation of animations) animation.cancel();
    if (mainRouteFade) {
      mainRouteFade.cancel();
      for (const rail of timeline.querySelectorAll(".timeline-track-rail--inactive")) {
        rail.style.removeProperty("--main-rail-colors");
      }
    }
  }

  function editableEntries(type) {
    if (type === "unknownSong") return entries.unknownSong;
    return (branches[activeBranchIndex]?.entries ?? entries)[type];
  }

  function* routeEntries(type, branch) {
    if (branch) {
      for (const entry of entries[type]) {
        if (entry.start >= branch.start) continue;
        if (type === "marker" && entry.end > branch.start) {
          if (entry.branchOverlap === "clip") {
            yield { entry: { ...entry, end: branch.start }, index: null };
            continue;
          }
          if (entry.branchOverlap !== "show") continue;
        }
        yield { entry, index: null };
      }
    }
    const group = (branch?.entries ?? entries)[type];
    for (const [index, entry] of group.entries()) {
      if (branch && entry.start < branch.start) continue;
      yield { entry, index };
    }
  }

  function* inactiveRouteEntries(type, branch) {
    if (!branch) return;
    for (const entry of entries[type]) {
      if (entry.start === branch.start) continue;
      if (entry.start >= branch.start) yield { entry, index: null };
      else if (type === "marker" && !entry.song && entry.end > branch.start && entry.branchOverlap !== "clip") {
        yield { entry: { ...entry, start: branch.start }, index: null };
      }
    }
  }

  function renderEntries(root, editable = false) {
    if (root === screen) {
      stopBranchTransition();
      hideEventTooltip();
    }
    const content = root.querySelector(".timeline");
    const branch = root === screen ? branches[activeBranchIndex] : null;
    const useBranch = Boolean(branch);
    const branchStart = branch?.start ?? Infinity;
    content.classList.toggle("timeline--if-route", useBranch);
    content.classList.toggle("timeline--if-route-below", branch?.arrowSide === "below");
    if (branch) content.style.setProperty("--branch-start-offset", branch.start - 1);
    else content.style.removeProperty("--branch-start-offset");
    if (root === screen) addBranchButton.hidden = useBranch;
    root.querySelector("#timeline-route-controls").hidden = !useBranch && !editable;
    root.querySelector("#return-main-route").hidden = !useBranch;
    root.querySelector("#edit-branch").hidden = !useBranch || !editable;
    root.querySelector("#edit-main-footer").hidden = useBranch || !editable;
    root.querySelector("#add-quote").hidden = !editable;
    const routeTitle = root.querySelector("#timeline-route-title");
    const footerTitle = branch ? branch.footerTitle : mainFooterTitle;
    routeTitle.textContent = contentText(footerTitle);
    routeTitle.hidden = !footerTitle;
    content.style.setProperty("--major-intervals", lastPosition - 1);
    const timeLabels = Array.from(routeEntries("time", branch));
    const positionsWithTime = new Set();
    for (const { entry: { start } } of timeLabels) {
      const position = Math.round(start);
      if ((position >= branchStart) === (start >= branchStart)) positionsWithTime.add(position);
    }
    const reference = content.querySelector(".timeline-reference");
    reference.hidden = !editable;
    while (reference.childElementCount > lastPosition) reference.lastElementChild.remove();
    for (let position = reference.childElementCount + 1; position <= lastPosition; position++) {
      const label = document.createElement("span");
      label.textContent = position;
      reference.append(label);
    }
    for (const [index, label] of Array.from(reference.children).entries()) {
      label.classList.toggle("timeline-after-branch", index + 1 >= branchStart);
      label.classList.toggle("timeline-at-branch", index + 1 === branchStart);
      label.classList.toggle("timeline-reference-with-time", positionsWithTime.has(index + 1));
    }
    renderBranchArrows(content, useBranch);
    renderTrackColors(content, routeEntries("trackColor", branch), editable, branchStart);
    renderTrackEnds(content, branch, editable);
    renderDividers(root, routeEntries("divider", branch), editable, branchStart);
    renderQuotes(content, routeEntries("quote", branch), editable, branchStart);
    const branchStarts = new Set(branch ? [branch.start] : branches.map(route => route.start));
    renderMarkers(root, inactiveRouteEntries("marker", branch), false, branchStarts, Infinity, true);
    renderMarkers(root, routeEntries("marker", branch), editable, branchStarts, branchStart);
    renderUnknownSongs(root, editable, useBranch);
    layoutMarkers(content);
    renderTimeLabels(root, inactiveRouteEntries("time", branch), false, Infinity, true);
    renderTimeLabels(root, timeLabels, editable, branchStart);
    if (root === screen) {
      fitEnglishTimeLabels();
      alignTimelineNames();
      keepLowerRouteInView();
    } else {
      content.querySelector(".timeline-names").classList.remove("timeline-after-branch");
    }
  }

  function renderBranchArrows(content, useBranch) {
    const layer = content.querySelector(".timeline-branches");
    layer.replaceChildren();
    if (useBranch) return;
    const template = content.querySelector("#branch-arrow-template");
    const ordered = branches.map((branch, index) => ({ branch, index }))
      .sort((first, second) => first.branch.start - second.branch.start);
    for (const { branch, index } of ordered) {
      const arrow = template.content.firstElementChild.cloneNode(true);
      const caption = arrow.querySelector(".timeline-branch-caption");
      const label = contentText(branch.caption) || uiText("분기 루트 {number}", { number: index + 1 });
      const below = branch.arrowSide === "below";
      arrow.classList.toggle("timeline-branch-arrow--below", below);
      arrow.dataset.branchIndex = index;
      arrow.setAttribute("aria-label", uiText("{label} 열기", { label }));
      arrow.setAttribute("aria-description", uiText(below ? "{name} 기준선 아래" : "{name} 기준선 위",
        { name: contentText(below ? perspectiveNames.rino : perspectiveNames.yuma) }));
      arrow.title = uiText("{label} 열기", { label });
      arrow.style.setProperty("--branch-position", branch.start);
      caption.textContent = contentText(branch.caption);
      caption.hidden = !branch.caption;
      layer.append(arrow);
    }
    layoutBranchArrows(content);
  }

  function layoutBranchArrows(content) {
    const upperRows = [];
    const lowerRows = [];
    for (const arrow of content.querySelectorAll(".timeline-branch-arrow")) {
      const rowEnds = arrow.classList.contains("timeline-branch-arrow--below") ? lowerRows : upperRows;
      const start = Number(arrow.style.getPropertyValue("--branch-position"));
      const center = (start - 1) * majorStep;
      const caption = arrow.querySelector(".timeline-branch-caption");
      const estimatedWidth = Math.min(caption.textContent.length * 12 + 6, 262);
      const halfWidth = Math.max(54, caption.getBoundingClientRect().width || estimatedWidth) / 2 + 4;
      const availableRow = rowEnds.findIndex(end => end <= center - halfWidth);
      const row = availableRow === -1 ? rowEnds.length : availableRow;
      rowEnds[row] = center + halfWidth;
      arrow.style.setProperty("--branch-level", row);
    }
    content.style.setProperty("--branch-extra-levels", Math.max(0, upperRows.length - 1, lowerRows.length - 1));
  }

  function refreshTimelineLabels(recenter = true) {
    layoutBranchArrows(timeline);
    keepDividerCaptionsAboveMarkers(timeline);
    trimMarkerConnectors(timeline);
    fitEnglishTimeLabels();
    alignTimelineNames();
    if (recenter) keepLowerRouteInView();
  }

  function createEntryButton(type, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.entryType = type;
    button.dataset.entryIndex = index;
    return button;
  }

  function renderTrackColors(content, items, editable, branchStart) {
    const changes = Array.from(items);
    const percentAt = position => (position - 1) / (lastPosition - 1) * 100 + "%";
    for (const track of content.querySelectorAll(".timeline-track")) {
      const perspective = track.dataset.perspective;
      const points = changes.filter(({ entry }) => entry.perspective === perspective)
        .sort((a, b) => a.entry.start - b.entry.start);
      track.querySelectorAll(".timeline-track-color-edit").forEach(button => button.remove());
      track.setAttribute("aria-hidden", String(!editable));
      track.style.removeProperty("--track-colors");
      track.style.removeProperty("--track-bend-color");
      if (!points.length) continue;

      const bend = points.findLast(({ entry }) => entry.start <= branchStart);
      if (Number.isFinite(branchStart) && bend) track.style.setProperty("--track-bend-color", bend.entry.color);

      const stops = [`var(--track-color) 0% ${percentAt(points[0].entry.start)}`];
      for (const [pointIndex, { entry: { start, color }, index }] of points.entries()) {
        const end = points[pointIndex + 1]?.entry.start ?? lastPosition;
        stops.push(`${color} ${percentAt(start)} ${percentAt(end)}`);
        if (!editable || index === null) continue;
        const button = createEntryButton("trackColor", index);
        const name = contentText(perspectiveNames[perspective]);
        button.className = "timeline-track-color-edit";
        button.classList.toggle("timeline-after-branch", start >= branchStart);
        button.title = uiText("{name} 기준선 색 수정 ({position})", { name, position: uiText("{number}번", { number: start }) });
        button.setAttribute("aria-label", button.title);
        button.style.setProperty("--track-change-color", color);
        button.style.setProperty("--track-edit-offset", start - 1);
        track.append(button);
      }
      track.style.setProperty("--track-colors", `linear-gradient(to right, ${stops.join(", ")})`);
    }
  }

  function renderTrackEnds(content, branch, editable) {
    const [mainEnd] = entries.trackEnd;
    const branchEnd = branch?.entries.trackEnd.find(end => end.start >= branch.start);
    const routeEnd = branch ? branchEnd : mainEnd;
    const layer = content.querySelector(".timeline-route-ends");
    layer.replaceChildren();
    const reference = content.querySelector(".timeline-reference");
    reference.querySelector(".timeline-at-end")?.classList.remove("timeline-at-end");
    if (routeEnd) reference.children[routeEnd.start - 1]?.classList.add("timeline-at-end");
    content.classList.toggle("timeline--disconnected-branch", Boolean(branch && mainEnd && mainEnd.start < branch.start));
    for (const [property, end] of [["--track-end-inset", mainEnd], ["--branch-end-inset", branchEnd]]) {
      if (end) content.style.setProperty(property, (lastPosition - end.start) / (lastPosition - 1) * 100 + "%");
      else content.style.removeProperty(property);
    }
    if (branchEnd) content.style.setProperty("--branch-end-offset", branchEnd.start - 1);
    else content.style.removeProperty("--branch-end-offset");
    if (!routeEnd) {
      content.style.removeProperty("--route-end-offset");
      return;
    }

    content.style.setProperty("--route-end-offset", routeEnd.start - 1);
    const marker = editable ? createEntryButton("trackEnd", 0) : document.createElement("div");
    marker.className = "timeline-route-end";
    marker.classList.toggle("timeline-after-branch", Boolean(branch));
    marker.textContent = "END";
    if (editable) {
      marker.title = uiText("기준선 종료 수정 ({position})", { position: uiText("{number}번", { number: routeEnd.start }) });
      marker.setAttribute("aria-label", `END · ${marker.title}`);
    }
    if (branch) {
      const name = document.createElement("span");
      const routeName = [branch.footerTitle, branch.caption]
        .map(label => label.replace(/^IF\s*루트\s*[:：]?\s*/i, "").trim()).find(Boolean);
      name.className = "timeline-route-end-name";
      name.textContent = uiText("IF 루트: {label}", {
        label: contentText(routeName) || uiText("분기 루트 {number}", { number: branches.indexOf(branch) + 1 })
      });
      marker.append(name);
    }
    layer.append(marker);
  }

  function renderDividers(root, items, editable, branchStart) {
    const layer = root.querySelector(".timeline-dividers");
    layer.replaceChildren();
    for (const { entry: { title, start }, index } of items) {
      const divider = editable && index !== null ? createEntryButton("divider", index) : document.createElement("div");
      divider.className = "timeline-divider";
      divider.classList.toggle("timeline-after-branch", start >= branchStart);
      divider.style.setProperty("--divider-position", start);
      if (start < 1.7) divider.style.setProperty("--divider-caption-align", "0%");
      if (start > lastPosition - 0.7) divider.style.setProperty("--divider-caption-align", "-100%");

      const caption = document.createElement("span");
      caption.className = "timeline-divider-caption";
      caption.textContent = contentText(title);
      divider.append(caption);
      layer.append(divider);
    }
  }

  function renderQuotes(content, items, editable, branchStart) {
    const layer = content.querySelector(".timeline-quotes");
    layer.replaceChildren();
    for (const { entry, index } of items) {
      const box = document.createElement("div");
      box.className = "timeline-quote";
      box.classList.toggle("timeline-after-branch", entry.start >= branchStart);
      box.style.setProperty("--quote-offset-x", entry.start - 1);
      box.style.setProperty("--quote-offset-y", entry.y + "px");
      for (const dimension of Object.keys(quoteSizeInputs)) {
        const size = quoteSize(entry, dimension);
        if (size !== undefined) box.style.setProperty(`--quote-${dimension}`, size + "px");
      }
      const text = document.createElement("div");
      appendLocalizedRichText(text, entry.titleMarkup, entry.title);
      box.append(text);
      if (editable && index !== null) {
        const button = createEntryButton("quote", index);
        button.className = "timeline-quote-edit";
        button.setAttribute("aria-label", uiText("글귀 수정 ({title})", { title: entry.title }));
        text.setAttribute("aria-hidden", "true");
        box.append(button);
      }
      layer.append(box);
    }
  }

  function renderMarkers(root, items, editable, branchStarts, branchStart, inactive = false) {
    const content = root.querySelector(".timeline");
    const laneSelector = inactive ? ".timeline-events--inactive" : ".timeline-events:not(.timeline-events--inactive)";
    const lanes = new Map(
      Array.from(content.querySelectorAll(laneSelector), lane => [lane.dataset.perspective, lane])
    );
    for (const lane of lanes.values()) lane.replaceChildren();
    let captionExtraLines = 0;

    for (const { entry, index } of items) {
      const { perspective, title, caption, details, start, end = start } = entry;
      const song = entry.song === true;
      const summaryTitle = title || caption || (song ? "곡 마커" : "");
      const between = !song && entry.between === true && end > start;
      const visualOnly = inactive || entry.visualOnly === true;
      const canEdit = editable && index !== null;
      const marker = canEdit ? createEntryButton("marker", index) : document.createElement("div");
      marker.className = "timeline-event";
      marker.classList.toggle("timeline-after-branch", start >= branchStart);
      marker.classList.toggle("timeline-event--crosses-branch", !song && start < branchStart && end > branchStart);
      marker.classList.toggle("timeline-event--no-connector", entry.hideConnector === true);
      marker.classList.toggle("timeline-event--visual-only", visualOnly);
      marker.style.setProperty("--event-offset", start - 1);
      const position = song || end === start ? uiText("{number}번", { number: start }) :
        uiText("{start}번~{end}번", { start, end });
      const name = [contentText(caption), contentText(title || details)].filter(Boolean).join(" · ") ||
        (song ? uiText("곡 마커") : "");
      const description = name ? name + " (" + position + ")" : position;
      if (visualOnly && !canEdit) {
        marker.setAttribute("aria-hidden", "true");
      } else {
        marker.setAttribute("aria-label", description);
        if (!canEdit) {
          marker.setAttribute("role", "img");
          marker.setAttribute("aria-haspopup", "dialog");
          marker.tabIndex = 0;
        }
      }
      if (!visualOnly) appendMarkerTooltip(marker, entry, summaryTitle);

      if (song) {
        marker.classList.add("timeline-event--song");
        if (isSongLayer(entry.songLayer)) marker.dataset.fixedLevel = entry.songLayer - 1;
        appendSongImage(marker, entry);
      } else if (!between) {
        const pin = document.createElement("span");
        pin.className = "timeline-event-pin";
        if (!inactive && start === end && branchStarts.has(start)) {
          const star = document.createElement("span");
          star.className = "timeline-event-branch-star";
          star.setAttribute("aria-hidden", "true");
          pin.append(star);
          marker.setAttribute("aria-description", uiText("분기점"));
        }
        marker.append(pin);
      }

      if (caption) {
        const captionLabel = document.createElement("span");
        captionLabel.className = "timeline-event-caption";
        captionLabel.textContent = contentText(caption);
        captionExtraLines = Math.max(captionExtraLines, captionLabel.textContent.split(/\r\n?|\n/).length - 1);
        marker.style.setProperty("--event-center-offset", song ? start - 1 : (start + end) / 2 - 1);
        marker.append(captionLabel);
      }

      if (!song && end > start) {
        marker.classList.add(between ? "timeline-event--between" : "timeline-event--range");
        marker.style.setProperty("--event-length", end - start);
        marker.classList.toggle("timeline-event--filled", !between && entry.rangeFilled === true);
      }
      lanes.get(perspective).append(marker);
    }
    if (!inactive) content.style.setProperty("--event-caption-extra-lines", captionExtraLines);
  }

  function renderUnknownSongs(root, editable, useBranch) {
    const songCount = entries.unknownSong.length;
    root.style.setProperty("--unknown-song-count", songCount);
    const menu = root.querySelector(".timeline-unknown-songs");
    menu.hidden = useBranch;
    root.querySelector(".timeline-unknown-songs-shelf").hidden = useBranch;
    if (useBranch) {
      menu.open = false;
      return;
    }

    for (const area of root.querySelectorAll(".unknown-songs-area")) {
      const list = area.querySelector(".unknown-songs-list");
      list.replaceChildren();
      area.querySelector(".unknown-songs-empty").hidden = songCount > 0;
      area.querySelector(".unknown-songs-add").hidden = !editable;

      for (const [index, entry] of entries.unknownSong.entries()) {
        const title = entry.title || entry.caption || "곡 마커";
        const marker = editable ? createEntryButton("unknownSong", index) : document.createElement("div");
        marker.classList.add("timeline-event", "unknown-song-marker",
          entry.perspective === "rino" ? "timeline--yellow" : "timeline--blue");
        marker.setAttribute("aria-label", contentText(title));
        marker.setAttribute("aria-haspopup", "dialog");
        if (!editable) {
          marker.setAttribute("role", "img");
          marker.tabIndex = 0;
        }
        appendMarkerTooltip(marker, entry, title);

        const cover = document.createElement("span");
        cover.className = "timeline-event--song";
        cover.setAttribute("aria-hidden", "true");
        appendSongImage(cover, entry);
        const caption = document.createElement("span");
        caption.textContent = contentText(entry.caption || title);
        marker.append(cover, caption);
        list.append(marker);
      }
    }
  }

  function appendSongImage(cover, entry) {
    if (isHexColor(entry.songBorderColor)) cover.style.setProperty("--song-marker-border", entry.songBorderColor);
    if (!isSongImage(entry.songImage)) return;
    const image = document.createElement("img");
    image.src = entry.songImage;
    image.alt = "";
    image.draggable = false;
    cover.append(image);
  }

  function appendMarkerTooltip(marker, entry, summaryTitle) {
    const { title, details, titleMarkup, detailsMarkup } = entry;
    marker.dataset.eventDetails = [contentText(details), contentText(summaryTitle)].filter(Boolean).join("\n\n");
    if (entry.letter === true) marker.dataset.eventLetter = "";
    if (marker.dataset.eventDetails && (titleMarkup || detailsMarkup)) {
      const summary = document.createElement("template");
      summary.className = "timeline-event-summary";
      for (const [text, markup] of [[details, detailsMarkup], [summaryTitle, title ? titleMarkup : ""]]) {
        if (!text) continue;
        const section = document.createElement("div");
        section.className = "timeline-tooltip-section";
        appendLocalizedRichText(section, markup, text);
        summary.content.append(section);
      }
      marker.append(summary);
    }
    for (const [kind, text, markup] of [
      ["evidence", entry.evidence, entry.evidenceMarkup],
      ["note", entry.note, entry.noteMarkup]
    ]) {
      if (!text) continue;
      const contents = document.createElement("template");
      contents.className = "timeline-event-" + kind;
      appendLocalizedRichText(contents.content, markup, text);
      marker.append(contents);
    }
  }

  function appendLocalizedRichText(target, markup, source) {
    const translated = contentText(source);
    if (translated === source || !markup) {
      appendRichText(target, markup, translated);
      return;
    }

    // Keep uniformly bold marker fields bold in the translated view.
    const original = document.createDocumentFragment();
    appendRichText(original, markup, source);
    const walker = document.createTreeWalker(original, NodeFilter.SHOW_TEXT);
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (!text.data.trim()) continue;
      let weight = 400;
      for (let parent = text.parentElement; parent; parent = parent.parentElement) {
        if (parent.style.fontWeight) {
          weight = parent.style.fontWeight === "bold" ? 700 : Number(parent.style.fontWeight);
          break;
        }
        if (parent.matches("b, strong")) {
          weight = 700;
          break;
        }
      }
      if (weight < 700) {
        target.append(translated);
        return;
      }
    }
    const strong = document.createElement("strong");
    strong.textContent = translated;
    target.append(strong);
  }

  function layoutMarkers(content) {
    const transitionWidth = majorStep / minorDivisions;
    let extraLevels = 0;
    for (const lane of content.querySelectorAll(".timeline-events")) {
      const placed = [];
      const connectors = [];
      const fixedSongs = Array.from(lane.querySelectorAll("[data-fixed-level]"), marker => ({
        center: Number(marker.style.getPropertyValue("--event-offset")) * majorStep +
          (marker.classList.contains("timeline-after-branch") ? transitionWidth : 0),
        level: Number(marker.dataset.fixedLevel)
      }));
      // Markers are rendered in the order they were added.
      for (const marker of lane.querySelectorAll(".timeline-event")) {
        const offset = Number(marker.style.getPropertyValue("--event-offset"));
        const length = Number(marker.style.getPropertyValue("--event-length"));
        const markerAfterBranch = marker.classList.contains("timeline-after-branch");
        const markerCrossesBranch = marker.classList.contains("timeline-event--crosses-branch");
        const start = offset * majorStep + (markerAfterBranch ? transitionWidth : 0);
        const end = (offset + length) * majorStep + (markerAfterBranch || markerCrossesBranch ? transitionWidth : 0);
        const between = marker.classList.contains("timeline-event--between");
        const song = marker.classList.contains("timeline-event--song");
        const outer = between || song;
        const midpoint = (start + end) / 2;
        const radius = song ? songRadius : pinRadius;
        const left = between ? start : Math.min(start, midpoint - radius);
        const right = between ? end : Math.max(end, midpoint + radius);
        let level = Number(marker.dataset.fixedLevel);
        if (marker.dataset.fixedLevel === undefined) {
          level = outer ? 2 : 0;
          const occupiedLevels = new Set();
          for (const previous of placed) {
            if (left >= previous.right || previous.left >= right) continue;
            if ((song && previous.between) || (between && previous.song)) continue;
            if (!outer && previous.outer) {
              occupiedLevels.add(previous.level);
              continue;
            }
            const gap = outer && !previous.outer ? 2 : 1;
            level = Math.max(level, previous.level + gap);
          }
          for (const fixed of fixedSongs) {
            if (!between && left < fixed.center + songRadius && fixed.center - songRadius < right) {
              occupiedLevels.add(fixed.level);
            }
          }
          // An outer or fixed marker only blocks the row it actually occupies.
          while (occupiedLevels.has(level)) level += 1;
          placed.push({ left, right, between, song, outer, level });
        }
        marker.style.setProperty("--event-level", level);
        extraLevels = Math.max(extraLevels, level);
        if (marker.classList.contains("timeline-event--no-connector")) continue;
        const endpoints = length > 0 ? [offset, offset + length] : [offset];
        for (const [endpointIndex, endpoint] of endpoints.entries()) {
          const connector = document.createElement("span");
          connector.className = "timeline-event-connector";
          connector.classList.toggle("timeline-branch-connector", markerAfterBranch);
          connector.setAttribute("aria-hidden", "true");
          connector.style.setProperty("--connector-offset", endpoint);
          connector.style.setProperty("--event-level", level);
          if (markerAfterBranch) connector.style.setProperty("--connector-marker-shift", "var(--branch-track-shift)");
          if (markerAfterBranch || (markerCrossesBranch && endpointIndex === 1)) {
            connector.style.setProperty("--connector-track-shift", "var(--branch-track-shift)");
            connector.style.setProperty("--connector-branch-run", "var(--branch-transition-width)");
          }
          connectors.push(connector);
        }
      }
      lane.querySelectorAll(".timeline-event-connector").forEach(connector => connector.remove());
      lane.prepend(...connectors);
    }
    content.style.setProperty("--event-extra-levels", extraLevels);
    keepDividerCaptionsAboveMarkers(content);
    trimMarkerConnectors(content);
  }

  function keepDividerCaptionsAboveMarkers(content) {
    const property = "--divider-caption-clearance";
    if (!content.isConnected) {
      content.style.removeProperty(property);
      return;
    }

    const topRowHeight = parseFloat(getComputedStyle(content).gridTemplateRows) || 0;
    const markerBounds = Array.from(content.querySelectorAll(
      ".timeline-events .timeline-event, .timeline-event-caption, .timeline-branch-arrow"
    ), marker => marker.getBoundingClientRect()).filter(bounds => bounds.width && bounds.height);
    const gap = 8;
    let requiredHeight = 0;
    for (const caption of content.querySelectorAll(".timeline-divider-caption")) {
      const divider = caption.getBoundingClientRect();
      for (const marker of markerBounds) {
        if (marker.left >= divider.right || marker.right <= divider.left) continue;
        requiredHeight = Math.max(requiredHeight, topRowHeight + divider.bottom + gap - marker.top);
      }
    }
    content.style.setProperty(property, `${Math.ceil(requiredHeight)}px`);
  }

  function trimMarkerConnectors(content) {
    if (!content.isConnected) return;
    const gap = 4;
    for (const lane of content.querySelectorAll(".timeline-events")) {
      const aboveTrack = lane.dataset.perspective === "yuma";
      const track = content.querySelector(`.timeline-track[data-perspective="${lane.dataset.perspective}"]`);
      const mainBounds = track.getBoundingClientRect();
      const branchBounds = track.querySelector(".timeline-track-rail--after").getBoundingClientRect();
      const captions = Array.from(lane.querySelectorAll(".timeline-event-caption"),
        caption => caption.getBoundingClientRect());
      const connectors = Array.from(lane.querySelectorAll(".timeline-event-connector"),
        connector => ({ connector, bounds: connector.getBoundingClientRect() }));

      for (const { connector, bounds } of connectors) {
        const trackBounds = connector.style.getPropertyValue("--connector-track-shift") ? branchBounds : mainBounds;
        const boundary = aboveTrack ? trackBounds.top : trackBounds.bottom;
        const trackAbove = Math.abs(bounds.top - boundary) < Math.abs(bounds.bottom - boundary);
        connector.classList.toggle("timeline-event-connector--track-above", trackAbove);
        let cut = 0;
        for (const caption of captions) {
          if (bounds.left >= caption.right || bounds.right <= caption.left ||
              bounds.top >= caption.bottom || bounds.bottom <= caption.top) continue;
          const distance = trackAbove ? caption.bottom - bounds.top : bounds.bottom - caption.top;
          cut = Math.max(cut, distance + gap);
        }
        if (cut > 0) connector.style.setProperty("--connector-cut", Math.min(cut, bounds.height) + "px");
        else connector.style.removeProperty("--connector-cut");
      }
    }
  }

  function renderTimeLabels(root, items, editable, branchStart, inactive = false) {
    const lane = root.querySelector(inactive ? ".timeline-times--inactive" : ".timeline-times:not(.timeline-times--inactive)");
    lane.replaceChildren();
    for (const { entry: { title, start }, index } of items) {
      const label = editable && index !== null ? createEntryButton("time", index) : document.createElement("span");
      label.className = "timeline-time";
      label.classList.toggle("timeline-after-branch", start >= branchStart);
      label.textContent = contentText(title);
      label.title = label.textContent;
      label.style.setProperty("--time-offset", start - 1);
      if (start < 1.5) label.style.setProperty("--time-anchor", "0%");
      if (start > lastPosition - 0.5) label.style.setProperty("--time-anchor", "-100%");
      lane.append(label);
    }
  }

  function fitEnglishTimeLabels() {
    if (language !== "en") return;
    const labels = Array.from(timeline.querySelectorAll(".timeline-time"));
    for (const label of labels) label.classList.remove("timeline-time--compact");
    const overflowing = labels.filter(label => label.scrollWidth > label.clientWidth);
    for (const label of overflowing) label.classList.add("timeline-time--compact");
  }

  function showStatus(message) {
    status.textContent = uiText(message, { upper: contentText(perspectiveNames.yuma), lower: contentText(perspectiveNames.rino) });
    status.hidden = !message;
  }

  function setPlacing(type) {
    placing = type;
    screen.classList.toggle("is-placing", Boolean(type));
    for (const [entryType, button] of Object.entries(addButtons)) {
      button.setAttribute("aria-pressed", String(type === entryType));
    }
    showStatus(placementHints[type] ?? "");
  }

  function positionAt(clientX, track, snap = true) {
    const visualOffset = (clientX - track.left) * (lastPosition - 1) / track.width;
    const branch = branches[activeBranchIndex];
    const afterBranch = branch && clientX >= xAtPosition(track, branch.start);
    const offset = afterBranch ? visualOffset - 1 / minorDivisions : visualOffset;
    const precision = snap ? minorDivisions : 1000;
    const position = 1 + Math.round(offset * precision) / precision;
    return Math.min(lastPosition, Math.max(afterBranch ? branch.start : 1, position));
  }

  function quoteAt(clientX, clientY, track) {
    const rail = activeBranchIndex === null ? track :
      blueTrack.querySelector(".timeline-track-rail--after").getBoundingClientRect();
    return { start: positionAt(clientX, track, false), y: Math.round(clientY - rail.top - rail.height / 2) };
  }

  function openEntryDialog(type, entry, index = null) {
    const branch = branches[activeBranchIndex];
    const unknownSong = type === "unknownSong";
    if (!unknownSong && branch && entry.start < branch.start) {
      showStatus("분기 시작점부터 위치를 선택해 주세요.");
      return;
    }
    hideEventTooltip();
    setPlacing(null);
    editing = {
      type, index,
      songImage: isSongImage(entry.songImage) ? entry.songImage : "",
      songImageRequest: null,
      songBorderColor: isHexColor(entry.songBorderColor) ? entry.songBorderColor : ""
    };
    richSelection = null;
    form.reset();
    startInput.setCustomValidity("");
    songImageInput.setCustomValidity("");
    songLayerInput.setCustomValidity("");
    songLayerInput.value = isSongLayer(entry.songLayer) ? entry.songLayer : "";
    showSongImagePreview(editing.songImage);
    const marker = type === "marker" || unknownSong;
    const quote = type === "quote";
    const richTitle = marker || quote;
    const trackColor = type === "trackColor";
    const trackSetting = trackColor || type === "trackEnd";
    const itemName = entryNames[type];
    const name = uiText(itemName);
    dialogTitle.textContent = uiText(index === null ? "{name} 추가" : "{name} 수정", { name });
    saveButton.textContent = uiText("{name} 저장", { name });
    titleLabel.textContent = uiText(unknownSong ? "곡 이름" : marker ? "사건 이름" : type === "divider" ? "구분선 문구" : itemName);
    document.querySelector("#marker-detail-label").textContent = uiText(unknownSong ? "곡 정보" : "세부 시간");
    titleField.hidden = trackSetting;
    formatting.hidden = !richTitle;
    titleInput.hidden = !richTitle;
    titleInput.replaceChildren();
    if (richTitle) appendRichText(titleInput, entry.titleMarkup, entry.title);
    labelTitleInput.hidden = richTitle;
    labelTitleInput.disabled = richTitle || trackSetting;
    labelTitleInput.required = !labelTitleInput.disabled;
    labelTitleInput.placeholder = type === "time" ? uiText("예: 2022년 봄") : "";
    labelTitleInput.setCustomValidity("");
    labelTitleInput.value = richTitle ? "" : entry.title ?? "";
    quoteError.hidden = true;
    quoteYField.hidden = !quote;
    quoteYInput.disabled = !quote;
    quoteYInput.value = quote ? entry.y : "";
    quoteSizeFields.hidden = !quote;
    for (const [dimension, input] of Object.entries(quoteSizeInputs)) {
      input.disabled = !quote;
      input.value = quote ? quoteSize(entry, dimension) ?? "" : "";
    }
    captionField.hidden = !marker;
    captionInput.disabled = !marker;
    captionInput.value = marker ? entry.caption ?? "" : "";
    detailsField.hidden = !marker;
    detailsInput.replaceChildren();
    if (marker) appendRichText(detailsInput, entry.detailsMarkup, entry.details);
    evidenceField.hidden = !marker;
    evidenceInput.replaceChildren();
    if (marker) appendRichText(evidenceInput, entry.evidenceMarkup, entry.evidence);
    noteField.hidden = !marker;
    noteInput.replaceChildren();
    if (marker) appendRichText(noteInput, entry.noteMarkup, entry.note);
    markerOptions.hidden = !marker && !trackColor;
    perspectiveLabel.textContent = uiText(unknownSong ? "인물" : trackColor ? "기준선" : "시점");
    perspectiveInput.disabled = markerOptions.hidden;
    kindField.hidden = !marker || unknownSong;
    kindInput.disabled = kindField.hidden;
    displayOptions.hidden = !marker || unknownSong;
    letterInput.disabled = displayOptions.hidden;
    letterInput.checked = !displayOptions.hidden && entry.letter === true;
    hideConnectorInput.disabled = displayOptions.hidden;
    hideConnectorInput.checked = !displayOptions.hidden && entry.hideConnector === true;
    visualOnlyInput.disabled = displayOptions.hidden;
    visualOnlyInput.checked = !displayOptions.hidden && entry.visualOnly === true;
    perspectiveInput.value = entry.perspective ?? "yuma";
    trackColorField.hidden = !trackColor;
    trackColorInput.disabled = !trackColor;
    if (trackColor) {
      const track = perspectiveInput.value === "yuma" ? blueTrack : yellowTrack;
      trackColorInput.value = entry.color ?? getComputedStyle(track).getPropertyValue("--track-color").trim();
    }
    kindInput.value = "point";
    if (entry.song === true) kindInput.value = "song";
    else if (entry.end > entry.start) kindInput.value = entry.between === true ? "between" : "range";
    startInput.value = entry.start ?? "";
    endInput.value = entry.end ?? "";
    rangeFillInput.checked = entry.rangeFilled === true;
    branchOverlapInput.value = ["clip", "show"].includes(entry.branchOverlap) ? entry.branchOverlap : "hide";
    removeButton.hidden = index === null;
    updateMarkerFields();
    dialog.showModal();
    if (richTitle) titleInput.focus();
    else if (trackSetting) startInput.focus();
    else labelTitleInput.focus();
  }

  function rememberRichSelection() {
    if (!dialog.open || titleInput.hidden) return;
    const selection = window.getSelection();
    if (!selection.rangeCount) return;
    const field = richFields.find(input =>
      input.contains(selection.anchorNode) && input.contains(selection.focusNode)
    );
    if (!field) return;
    richSelection = { field, range: selection.getRangeAt(0).cloneRange() };
    for (const button of formatButtons) {
      button.setAttribute("aria-pressed", String(document.queryCommandState(button.dataset.format)));
    }
    const family = firstFontFamily(document.queryCommandValue("fontName"));
    fontSelect.value = fontFamilies.has(family) ? family : "Noto Sans KR";
  }

  function applyRichFormat(command, value = null) {
    const saved = richSelection;
    const field = saved?.field ?? titleInput;
    field.focus();
    if (saved && field.contains(saved.range.commonAncestorContainer)) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(saved.range);
    }
    document.execCommand("styleWithCSS", false, true);
    document.execCommand(command, false, value);
    rememberRichSelection();
  }

  function firstFontFamily(font) {
    return (font ?? "").split(",")[0].trim().replace(/^["']|["']$/g, "");
  }

  function saveRichText(field) {
    const clean = document.createElement("div");
    appendRichText(clean, field.innerHTML);
    return clean.innerHTML;
  }

  function appendRichText(target, markup, fallback = "") {
    if (!markup || typeof markup !== "string") {
      target.append(document.createTextNode(fallback));
      return;
    }
    const source = document.createElement("template");
    source.innerHTML = markup;
    appendAllowedFormatting(target, source.content);
  }

  function appendAllowedFormatting(target, source) {
    for (const node of source.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        target.append(document.createTextNode(node.data));
        continue;
      }
      const tag = richTags.get(node.nodeName);
      if (!tag) continue;

      const element = document.createElement(tag);
      const font = fontFamilies.get(firstFontFamily(node.style.fontFamily || node.getAttribute("face")));
      if (font || ["sans", "serif"].includes(node.dataset.font)) {
        element.dataset.font = font ?? node.dataset.font;
      }
      for (const [property, allowed] of Object.entries(richStyles)) {
        if (allowed.test(node.style[property])) element.style[property] = node.style[property];
      }
      appendAllowedFormatting(element, node);
      target.append(element);
    }
  }

  function updateMarkerFields() {
    const unknownSong = editing.type === "unknownSong";
    const range = kindInput.value === "range";
    const between = kindInput.value === "between";
    const song = kindInput.value === "song";
    const hasEnd = range || between;
    startField.hidden = unknownSong;
    startInput.disabled = unknownSong;
    positionLabel.textContent = uiText(editing.type === "trackEnd" ? "종료 위치" : editing.type === "trackColor" ? "색이 바뀌는 위치" :
      kindInput.disabled || song ? "위치" : between ? "앞 사건 위치" : "시작 위치");
    endPositionLabel.textContent = uiText(between ? "뒤 사건 위치" : "종료 위치");
    endField.hidden = !hasEnd;
    endInput.disabled = !hasEnd;
    endInput.required = hasEnd;
    endInput.setCustomValidity("");
    rangeFillField.hidden = !range;
    rangeFillInput.disabled = !range;
    const canSetBranchOverlap = hasEnd && !kindInput.disabled && activeBranchIndex === null;
    branchOverlapField.hidden = !canSetBranchOverlap;
    branchOverlapInput.disabled = !canSetBranchOverlap;
    songOptions.hidden = !song;
    songImageInput.disabled = !song;
    songBorderInput.disabled = !song;
    songLayerField.hidden = unknownSong;
    songLayerHelp.hidden = unknownSong;
    songLayerInput.disabled = !song || unknownSong;
    if (song) updateSongBorder();
    saveButton.disabled = song && Boolean(editing.songImageRequest);

    if (hasEnd && endInput.value === "" && startInput.valueAsNumber < lastPosition) {
      endInput.value = Math.floor(startInput.valueAsNumber) + 1;
    }
  }

  function isHexColor(color) {
    return typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color);
  }

  function isSongLayer(layer) {
    return Number.isSafeInteger(layer) && layer >= 1;
  }

  function updateSongBorder() {
    const track = perspectiveInput.value === "rino" ? yellowTrack : blueTrack;
    const color = editing.songBorderColor || getComputedStyle(track).getPropertyValue("--marker-outline").trim();
    if (songBorderInput.value !== color) songBorderInput.value = color;
    songImagePreview.style.setProperty("--song-marker-border", color);
    resetSongBorderButton.disabled = !editing.songBorderColor;
  }

  function isSongImage(value) {
    return typeof value === "string" && /^data:image\/(webp|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
  }

  function showSongImagePreview(source) {
    songImagePreview.hidden = !source;
    if (source) songPreviewImage.src = source;
    else songPreviewImage.removeAttribute("src");
  }

  async function prepareSongImage(file) {
    const bitmap = await createImageBitmap(file);
    try {
      const side = Math.min(bitmap.width, bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 192;
      const context = canvas.getContext("2d");
      context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side,
        0, 0, canvas.width, canvas.height);
      const image = canvas.toDataURL("image/webp", 0.82);
      if (!isSongImage(image)) throw new Error("Unable to encode song image.");
      return image;
    } finally {
      bitmap.close();
    }
  }

  function finishEdit() {
    dialog.close();
    renderEntries(screen, true);
    writeDraft();
    const focusTarget = editing.songArea?.querySelector(".unknown-songs-add") ?? viewport;
    focusTarget.focus({ preventScroll: true });
  }

  function showReadOnlyTimeline() {
    editorEnabled = false;
    setPlacing(null);
    editorToolbar.hidden = true;
    renderEntries(screen);
  }
})();
