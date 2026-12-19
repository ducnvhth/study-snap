/**
 * StudySnap — Logic Cổng Giáo Viên (`teacher.html`)
 * Bao gồm: Chữa BVN Ghi âm / Video bằng Voice, Bảng tổng hợp tự động, Giao BVN mới,
 * Tạo & Quản lý Tài khoản Học sinh, Quản lý Kho từ vựng & Soạn bài luyện tập cuối buổi.
 */

(function () {
  const currentUser = window.StudySnapAuth.enforceRole('teacher');
  if (!currentUser) return;

  const ICONS = {
    play: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>',
    video: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 8-6 4 6 4V8Z"></path><rect width="14" height="12" x="2" y="6" rx="2" ry="2"></rect></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    clock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
    alert: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg>',
    volume: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>',
    edit: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>',
    sortNone: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 15 5 5 5-5"></path><path d="m7 9 5-5 5 5"></path></svg>',
    sortAsc: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"></path></svg>',
    sortDesc: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>',
    refresh: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>',
    eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    eyeOff: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path><line x1="2" x2="22" y1="2" y2="22"></line></svg>'
  };

  let state = window.StudySnapStore.loadState();
  // Lưu tạm mật khẩu vừa cấp/vừa xem chỉ trong bộ nhớ phiên hiện tại (không lưu vào localStorage)
  const sessionIssuedPasswords = new Map();
  const visibleStudentPasswordIds = new Set();

  async function copyTextWithFallback(text) {
    const val = String(text || '');
    if (!val) return false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(val);
        return true;
      }
    } catch (e) {
      // Fallback to execCommand below when clipboard async activation expires
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = val;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(copied);
    } catch (err) {
      return false;
    }
  }

  const CUSTOM_SESSIONS_STORAGE_KEY = 'studysnap_custom_bvn_sessions';

  function loadCustomSessions() {
    try {
      if (typeof localStorage === 'undefined') return [];
      const raw = localStorage.getItem(CUSTOM_SESSIONS_STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr)
        ? arr.map(function (s) { return String(s || '').trim(); }).filter(Boolean)
        : [];
    } catch (e) {
      return [];
    }
  }

  function saveCustomSessions(list) {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(CUSTOM_SESSIONS_STORAGE_KEY, JSON.stringify(list || []));
    } catch (e) {
      // ignore
    }
  }

  let ui = {
    activeTab: 'practice',
    selectedClass: 'all',
    gradingSessionFilter: 'all',
    gradingPanelSession: '',
    matrixSessionFilter: 'all',
    manageSelectedSession: 'Buổi 1',
    customSessions: loadCustomSessions(),
    studentAccountsClassFilter: 'all',
    gradingStudentId: state.students[0] ? state.students[0].student_id : 'HS01',
    gradingAssignmentId: state.assignments[0] ? state.assignments[0].assignment_id : 'BVN01_1',
    gradingSubmissionId: null,
    matrixFilter: 'all',
    matrixSort: 'default',
    teacherDraftVoice: null,
    lastDiscardedVoiceId: null,
    activeTeacherRecordingMeta: null,
    voiceHistoryOpen: false,
    voiceHistoryFilter: 'current',
    isTeacherRecording: false,
    vocabFilter: '',
    selectedLesson: '',
    vocabSuiteConfigured: false,
    vocabProgressExpanded: false,
    selectedVocabAsgFilter: '',
    selectedPracticeExId: null,
    practiceClassFilter: 'all',
    practiceLevelFilter: 'all',
    lastRenderedPracticeExId: null,
    activeGradingSubId: null,
    practiceCurrentView: 'builder',
    practiceProgressClass: 'all',
    practiceProgressScope: 'assigned',
    practiceProgressFilter: 'all',
    practiceProgressSort: 'default',
    practiceProgressSearch: '',
    practiceDirtyMap: {}
  };

  const PRACTICE_DRAFT_BACKUP_KEY = 'studysnap_practice_draft_backup_v1';
  const PRACTICE_AUTOSAVE_DEBOUNCE_MS = 2500;
  const PRACTICE_AUTOSAVE_MAX_WAIT_MS = 15000;
  const practiceRevisionMap = {};
  const practiceAutoSaveState = {
    timers: {},
    firstDirtyAt: {},
    inFlight: {},
    reschedule: {},
    statusByExId: {}
  };
  let practiceLocalBackupTimer = null;
  let practiceSessionExpiredFlag = false;

  function formatClockTimeShort(ts) {
    try {
      return new Intl.DateTimeFormat('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(ts ? new Date(ts) : new Date());
    } catch (e) {
      const d = ts ? new Date(ts) : new Date();
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }
  }

  function loadPracticeBackupMap() {
    try {
      if (typeof localStorage === 'undefined') return {};
      const raw = localStorage.getItem(PRACTICE_DRAFT_BACKUP_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function savePracticeBackupMap(mapObj) {
    try {
      if (typeof localStorage === 'undefined') return;
      const clean = mapObj && typeof mapObj === 'object' ? mapObj : {};
      if (Object.keys(clean).length === 0) {
        localStorage.removeItem(PRACTICE_DRAFT_BACKUP_KEY);
      } else {
        localStorage.setItem(PRACTICE_DRAFT_BACKUP_KEY, JSON.stringify(clean));
      }
    } catch (e) {
      // Ignore quota errors cleanly
    }
  }

  function stripHugeDataUrlsForBackup(ex) {
    if (!ex) return null;
    const clone = JSON.parse(JSON.stringify(ex));
    if (Array.isArray(clone.sections)) {
      clone.sections.forEach(function (sec) {
        if (!sec || !sec.data) return;
        if (typeof sec.data.audio_url === 'string' && sec.data.audio_url.indexOf('data:') === 0 && sec.data.audio_url.length > 260000) {
          sec.data.audio_url = '';
        }
        if (typeof sec.data.image_url === 'string' && sec.data.image_url.indexOf('data:') === 0 && sec.data.image_url.length > 260000) {
          sec.data.image_url = '';
        }
        if (Array.isArray(sec.data.items)) {
          sec.data.items.forEach(function (it) {
            if (!it) return;
            if (typeof it.audio_url === 'string' && it.audio_url.indexOf('data:') === 0 && it.audio_url.length > 260000) {
              it.audio_url = '';
            }
            if (typeof it.image_url === 'string' && it.image_url.indexOf('data:') === 0 && it.image_url.length > 260000) {
              it.image_url = '';
            }
          });
        }
      });
    }
    return clone;
  }

  function persistPracticeBackupToLocal(ex) {
    if (!ex || !ex.exercise_id) return;
    const map = loadPracticeBackupMap();
    map[ex.exercise_id] = {
      exercise: stripHugeDataUrlsForBackup(ex),
      savedAt: Date.now(),
      dirty: true
    };
    savePracticeBackupMap(map);
  }

  function clearPracticeBackupFromLocal(exId) {
    if (!exId) return;
    const map = loadPracticeBackupMap();
    if (map[exId]) {
      delete map[exId];
      savePracticeBackupMap(map);
    }
  }

  function cancelPracticeAutoSaveTimer(exId) {
    if (!exId) return;
    if (practiceAutoSaveState.timers[exId]) {
      clearTimeout(practiceAutoSaveState.timers[exId]);
      delete practiceAutoSaveState.timers[exId];
    }
    delete practiceAutoSaveState.firstDirtyAt[exId];
  }

  function mergeResolvedMediaUrlsIntoLiveExercise(liveEx, uploadedEx) {
    if (!liveEx || !uploadedEx || !Array.isArray(liveEx.sections) || !Array.isArray(uploadedEx.sections)) return;
    const upSecMap = {};
    uploadedEx.sections.forEach(function (sec) {
      if (sec && sec.section_id) upSecMap[sec.section_id] = sec;
    });

    liveEx.sections.forEach(function (sec) {
      if (!sec || !sec.data) return;
      const upSec = upSecMap[sec.section_id];
      if (!upSec || !upSec.data) return;

      ['audio_url', 'image_url'].forEach(function (field) {
        const upVal = String(upSec.data[field] || '').trim();
        const curVal = String(sec.data[field] || '').trim();
        if (upVal && upVal.indexOf('data:') !== 0 && curVal.indexOf('data:') === 0) {
          sec.data[field] = upVal;
          if (field === 'audio_url') {
            delete sec.data._audio_backup_id;
            const urlInp = document.querySelector('[data-ls-audio-url="' + sec.section_id + '"]');
            if (urlInp && document.activeElement !== urlInp) {
              urlInp.value = upVal;
            }
          }
        }
      });

      if (Array.isArray(sec.data.items) && Array.isArray(upSec.data.items)) {
        const upItemMap = {};
        upSec.data.items.forEach(function (it) {
          if (it && it.id) upItemMap[it.id] = it;
        });
        sec.data.items.forEach(function (it) {
          if (!it) return;
          const upIt = upItemMap[it.id];
          if (!upIt) return;
          ['audio_url', 'image_url'].forEach(function (field) {
            const upVal = String(upIt[field] || '').trim();
            const curVal = String(it[field] || '').trim();
            if (upVal && upVal.indexOf('data:') !== 0 && curVal.indexOf('data:') === 0) {
              it[field] = upVal;
              if (field === 'audio_url') {
                delete it._audio_backup_id;
                const urlInp = document.querySelector('[data-ls-audio-url="' + sec.section_id + ':' + it.id + '"]');
                if (urlInp && document.activeElement !== urlInp) {
                  urlInp.value = upVal;
                }
              }
            }
          });
        });
      }
    });
  }

  function renderPracticeSessionBanner() {
    const bannerEl = document.getElementById('teacher-practice-session-banner');
    if (!bannerEl) return;
    if (!practiceSessionExpiredFlag) {
      bannerEl.style.display = 'none';
      bannerEl.innerHTML = '';
      return;
    }
    bannerEl.style.display = 'flex';
    bannerEl.innerHTML =
      '<div class="practice-session-banner-text">' +
        ICONS.alert +
        '<span>Phiên đăng nhập Giáo viên vừa hết hạn hoặc bị đổi ở tab khác. Bài soạn và file ghi âm của bạn vẫn đang được giữ an toàn trên máy! Hãy mở đăng nhập ở tab mới rồi bấm Lưu lại.</span>' +
      '</div>' +
      '<div class="practice-session-banner-actions">' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-open-relogin-new-tab">Mở đăng nhập (Tab mới)</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="btn-retry-practice-sync">Thử lưu lại lên máy chủ</button>' +
      '</div>';
  }

  function isPracticeExerciseDirty(exId) {
    return Boolean(exId && ui.practiceDirtyMap && ui.practiceDirtyMap[exId]);
  }

  function updatePracticeDraftStatusUi(ex) {
    const targetEx = ex || getActivePracticeExercise();
    const exId = targetEx ? targetEx.exercise_id : '';
    const isDirty = Boolean(exId && isPracticeExerciseDirty(exId));
    const stickySummary = document.getElementById('gform-sticky-summary');
    const maxScoreBadge = document.getElementById('teacher-practice-maxscore-badge');
    const btnSaveSticky = document.getElementById('btn-save-sticky-bar');
    const btnSaveTop = document.getElementById('btn-save-top-bar');
    const autoPill = document.getElementById('practice-autosave-status');

    if (stickySummary && targetEx) {
      const baseSummary = (targetEx.sections || []).length + ' phần • Tổng ' + (targetEx.total_score || 0) + ' điểm';
      stickySummary.textContent = isDirty ? baseSummary + ' • Chưa đồng bộ xong' : baseSummary;
    }
    if (maxScoreBadge && targetEx) {
      maxScoreBadge.textContent = isDirty
        ? 'Tổng ' + (targetEx.total_score || 0) + ' điểm (nháp)'
        : 'Tổng ' + (targetEx.total_score || 0) + ' điểm';
    }
    [btnSaveSticky, btnSaveTop].forEach(function (btn) {
      if (!btn) return;
      btn.classList.toggle('has-unsaved-draft', isDirty);
    });

    if (autoPill) {
      const stInfo = exId ? practiceAutoSaveState.statusByExId[exId] : null;
      autoPill.classList.remove('is-pending', 'is-saving', 'is-saved', 'is-error', 'is-idle');
      if (!targetEx) {
        autoPill.classList.add('is-idle');
        autoPill.innerHTML = '<span>Tự động lưu sẵn sàng</span>';
      } else if (practiceSessionExpiredFlag || (stInfo && stInfo.state === 'session_expired')) {
        autoPill.classList.add('is-error');
        autoPill.innerHTML = ICONS.alert + '<span>Hết phiên • Đã lưu nháp trên máy</span>';
      } else if (stInfo && stInfo.state === 'saving') {
        autoPill.classList.add('is-saving');
        autoPill.innerHTML = ICONS.refresh + '<span>Đang tự động lưu...</span>';
      } else if (stInfo && stInfo.state === 'error') {
        autoPill.classList.add('is-error');
        autoPill.innerHTML = ICONS.alert + '<span>Lỗi mạng • Đã giữ nháp trên máy</span>';
      } else if (isDirty || (stInfo && stInfo.state === 'pending')) {
        autoPill.classList.add('is-pending');
        autoPill.innerHTML = ICONS.clock + '<span>Đang chờ tự động lưu...</span>';
      } else if (stInfo && stInfo.state === 'saved' && stInfo.timeLabel) {
        autoPill.classList.add('is-saved');
        autoPill.innerHTML = ICONS.check + '<span>Đã tự động lưu ' + escapeHtml(stInfo.timeLabel) + '</span>';
      } else {
        autoPill.classList.add('is-saved');
        autoPill.innerHTML = ICONS.check + '<span>Đã đồng bộ máy chủ</span>';
      }
    }

    renderPracticeSessionBanner();
  }

  async function runPracticeAutoSave(targetExId) {
    const exId = String(targetExId || '').trim();
    if (!exId) return { ok: true, skipped: true };
    cancelPracticeAutoSaveTimer(exId);

    const ex = (state.practiceExercises || []).find(function (e) {
      return e && e.exercise_id === exId;
    });
    if (!ex) return { ok: true, skipped: true };

    const hasRemoteBackend = Boolean(
      (window.StudySnapStore && window.StudySnapStore.getGasUrl && window.StudySnapStore.getGasUrl()) ||
      (window.StudySnapAuth && typeof window.StudySnapAuth.isHttpRuntime === 'function' && window.StudySnapAuth.isHttpRuntime())
    );
    if (!hasRemoteBackend) return { ok: true, offline: true };

    if (practiceAutoSaveState.inFlight[exId]) {
      practiceAutoSaveState.reschedule[exId] = true;
      return { ok: true, queued: true };
    }

    const activeEx = getActivePracticeExercise();
    if (activeEx && activeEx.exercise_id === exId && typeof collectExerciseFromDom === 'function') {
      collectExerciseFromDom();
    }

    if (!String(ex.title || '').trim()) {
      ex.title = 'Bài luyện tập đang soạn';
    }
    if (!String(ex.lesson_tag || '').trim()) {
      ex.lesson_tag = 'Bài mới';
    }
    let totalScore = 0;
    (ex.sections || []).forEach(function (s) {
      totalScore += Number((s && s.max_score) || 0);
    });
    ex.total_score = totalScore;

    persistPracticeBackupToLocal(ex);

    const sentRev = practiceRevisionMap[exId] || 0;
    const snapshot = JSON.parse(JSON.stringify(ex));
    practiceAutoSaveState.inFlight[exId] = true;
    practiceAutoSaveState.statusByExId[exId] = { state: 'saving', timeLabel: '' };
    updatePracticeDraftStatusUi(getActivePracticeExercise());

    let res = null;
    try {
      res = await window.StudySnapStore.savePracticeExercise(state, snapshot, {
        silent: true,
        skipStateOverwrite: true
      });
    } catch (err) {
      res = { ok: false, error: 'Lỗi mạng khi tự động lưu.' };
    } finally {
      practiceAutoSaveState.inFlight[exId] = false;
    }

    const stillExists = (state.practiceExercises || []).find(function (e) {
      return e && e.exercise_id === exId;
    });
    if (!stillExists) {
      clearPracticeBackupFromLocal(exId);
      return { ok: true, deletedDuringSave: true };
    }

    if (res && res.ok) {
      practiceSessionExpiredFlag = false;
      mergeResolvedMediaUrlsIntoLiveExercise(stillExists, snapshot);
      if (res.practiceExercise) {
        mergeResolvedMediaUrlsIntoLiveExercise(stillExists, res.practiceExercise);
        if (res.practiceExercise.updated_at) {
          stillExists.created_at = res.practiceExercise.updated_at;
        }
      }
      if (window.StudySnapStore.syncLinkedPracticeAssignments) {
        window.StudySnapStore.syncLinkedPracticeAssignments(state, stillExists);
      }
      window.StudySnapStore.saveState(state);

      if ((practiceRevisionMap[exId] || 0) === sentRev) {
        clearPracticeExerciseDirty(exId);
      } else {
        practiceAutoSaveState.statusByExId[exId] = { state: 'pending', timeLabel: '' };
        updatePracticeDraftStatusUi(getActivePracticeExercise());
        schedulePracticeAutoSave(stillExists);
      }
    } else if (res && res.sessionExpired) {
      practiceSessionExpiredFlag = true;
      practiceAutoSaveState.statusByExId[exId] = { state: 'session_expired', timeLabel: '' };
      updatePracticeDraftStatusUi(getActivePracticeExercise());
    } else {
      practiceAutoSaveState.statusByExId[exId] = { state: 'error', timeLabel: '' };
      updatePracticeDraftStatusUi(getActivePracticeExercise());
    }

    if (practiceAutoSaveState.reschedule[exId]) {
      delete practiceAutoSaveState.reschedule[exId];
      if (isPracticeExerciseDirty(exId) && !practiceSessionExpiredFlag) {
        schedulePracticeAutoSave(stillExists, 400);
      }
    }
    return res;
  }

  function schedulePracticeAutoSave(ex, customDelayMs) {
    if (!ex || !ex.exercise_id) return;
    const exId = ex.exercise_id;
    const now = Date.now();
    if (!practiceAutoSaveState.firstDirtyAt[exId]) {
      practiceAutoSaveState.firstDirtyAt[exId] = now;
    }
    const elapsed = now - practiceAutoSaveState.firstDirtyAt[exId];
    const baseDelay = typeof customDelayMs === 'number' ? customDelayMs : PRACTICE_AUTOSAVE_DEBOUNCE_MS;
    const delay = elapsed >= PRACTICE_AUTOSAVE_MAX_WAIT_MS ? 200 : baseDelay;

    if (practiceAutoSaveState.timers[exId]) {
      clearTimeout(practiceAutoSaveState.timers[exId]);
    }
    practiceAutoSaveState.statusByExId[exId] = {
      state: practiceAutoSaveState.inFlight[exId] ? 'saving' : 'pending',
      timeLabel: ''
    };
    practiceAutoSaveState.timers[exId] = setTimeout(function () {
      runPracticeAutoSave(exId);
    }, delay);
  }

  function scheduleLocalDraftSnapshot(ex) {
    if (!ex || !ex.exercise_id) return;
    clearTimeout(practiceLocalBackupTimer);
    practiceLocalBackupTimer = setTimeout(function () {
      const activeEx = getActivePracticeExercise();
      if (activeEx && activeEx.exercise_id === ex.exercise_id && typeof collectExerciseFromDom === 'function') {
        collectExerciseFromDom();
      }
      persistPracticeBackupToLocal(ex);
      window.StudySnapStore.saveState(state);
    }, 350);
  }

  function markPracticeExerciseDirty(ex, saveToLocal) {
    if (!ex || !ex.exercise_id) return;
    const exId = ex.exercise_id;
    if (!ui.practiceDirtyMap) ui.practiceDirtyMap = {};
    ui.practiceDirtyMap[exId] = true;
    practiceRevisionMap[exId] = (practiceRevisionMap[exId] || 0) + 1;
    if (saveToLocal !== false) {
      persistPracticeBackupToLocal(ex);
      window.StudySnapStore.saveState(state);
    } else {
      scheduleLocalDraftSnapshot(ex);
    }
    schedulePracticeAutoSave(ex);
    updatePracticeDraftStatusUi(ex);
  }

  function clearPracticeExerciseDirty(exId) {
    if (!exId) return;
    if (ui.practiceDirtyMap) delete ui.practiceDirtyMap[exId];
    cancelPracticeAutoSaveTimer(exId);
    clearPracticeBackupFromLocal(exId);
    practiceSessionExpiredFlag = false;
    practiceAutoSaveState.statusByExId[exId] = {
      state: 'saved',
      timeLabel: formatClockTimeShort()
    };
    updatePracticeDraftStatusUi(getActivePracticeExercise());
  }

  function parseViDateTimeToMs(str) {
    const clean = String(str || '').trim();
    if (!clean) return 0;
    const mFull = clean.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s+(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (mFull) {
      const hh = String(mFull[1]).padStart(2, '0');
      const mm = String(mFull[2]).padStart(2, '0');
      const ss = String(mFull[3] || '00').padStart(2, '0');
      const dd = String(mFull[4]).padStart(2, '0');
      const mo = String(mFull[5]).padStart(2, '0');
      const t = Date.parse(mFull[6] + '-' + mo + '-' + dd + 'T' + hh + ':' + mm + ':' + ss + '+07:00');
      return Number.isFinite(t) ? t : 0;
    }
    const mDate = clean.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (mDate) {
      const dd = String(mDate[1]).padStart(2, '0');
      const mo = String(mDate[2]).padStart(2, '0');
      const t = Date.parse(mDate[3] + '-' + mo + '-' + dd + 'T00:00:00+07:00');
      return Number.isFinite(t) ? t : 0;
    }
    return 0;
  }

  async function restorePendingPracticeBackupsOnStartup() {
    const backupMap = loadPracticeBackupMap();
    const keys = Object.keys(backupMap).filter(function (id) {
      return backupMap[id] && backupMap[id].dirty && backupMap[id].exercise;
    });
    if (keys.length === 0) return false;

    if (window.StudySnapPracticeAudioBackup && typeof window.StudySnapPracticeAudioBackup.loadAll === 'function') {
      await window.StudySnapPracticeAudioBackup.loadAll();
    }

    if (!Array.isArray(state.practiceExercises)) state.practiceExercises = [];
    const hydratedIds = [];
    const syncKeys = [];
    let newestId = '';
    let newestTime = 0;

    keys.forEach(function (exId) {
      const rec = backupMap[exId];
      const existingIdx = state.practiceExercises.findIndex(function (e) {
        return e && e.exercise_id === exId;
      });
      const draftEx = JSON.parse(JSON.stringify(rec.exercise));
      if (window.StudySnapPracticeAudioBackup && Array.isArray(draftEx.sections)) {
        draftEx.sections.forEach(function (sec) {
          if (!sec || !sec.data) return;
          if (!sec.data.audio_url && sec.data._audio_backup_id) {
            const clip = window.StudySnapPracticeAudioBackup.getById(sec.data._audio_backup_id);
            if (clip && clip.dataUrl) {
              sec.data.audio_url = clip.dataUrl;
              sec.data.audio_duration = clip.duration || sec.data.audio_duration || '00:45';
            }
          }
          if (Array.isArray(sec.data.items)) {
            sec.data.items.forEach(function (it) {
              if (it && !it.audio_url && it._audio_backup_id) {
                const clip = window.StudySnapPracticeAudioBackup.getById(it._audio_backup_id);
                if (clip && clip.dataUrl) {
                  it.audio_url = clip.dataUrl;
                  it.audio_duration = clip.duration || it.audio_duration || '00:25';
                }
              }
            });
          }
        });
      }

      let finalExToKeep = draftEx;
      if (existingIdx >= 0) {
        const serverEx = state.practiceExercises[existingIdx];
        const serverMs = parseViDateTimeToMs(serverEx.created_at);
        const backupMs = Number(rec.savedAt) || 0;
        if (serverMs > 0 && backupMs > 0 && serverMs - backupMs > 5 * 60 * 1000) {
          // Only discard older backup if it has no un-uploaded audio missing on server
          let rescuedAudioCount = 0;
          const srvSecMap = {};
          (serverEx.sections || []).forEach(function (s) {
            if (s && s.section_id) srvSecMap[s.section_id] = s;
          });
          (draftEx.sections || []).forEach(function (dSec) {
            if (!dSec || !dSec.data) return;
            const sSec = srvSecMap[dSec.section_id];
            if (!sSec || !sSec.data) return;
            if (dSec.data.audio_url && String(dSec.data.audio_url).indexOf('data:') === 0 && !String(sSec.data.audio_url || '').trim()) {
              sSec.data.audio_url = dSec.data.audio_url;
              sSec.data.audio_duration = dSec.data.audio_duration || sSec.data.audio_duration;
              if (dSec.data._audio_backup_id) sSec.data._audio_backup_id = dSec.data._audio_backup_id;
              rescuedAudioCount++;
            }
            if (Array.isArray(dSec.data.items) && Array.isArray(sSec.data.items)) {
              const sItemMap = {};
              sSec.data.items.forEach(function (it) {
                if (it && it.id) sItemMap[it.id] = it;
              });
              dSec.data.items.forEach(function (dIt) {
                if (!dIt) return;
                const sIt = sItemMap[dIt.id];
                if (sIt && dIt.audio_url && String(dIt.audio_url).indexOf('data:') === 0 && !String(sIt.audio_url || '').trim()) {
                  sIt.audio_url = dIt.audio_url;
                  sIt.audio_duration = dIt.audio_duration || sIt.audio_duration;
                  if (dIt._audio_backup_id) sIt._audio_backup_id = dIt._audio_backup_id;
                  rescuedAudioCount++;
                }
              });
            }
          });
          if (rescuedAudioCount === 0) {
            clearPracticeBackupFromLocal(exId);
            return;
          }
          finalExToKeep = serverEx;
        }
      }

      if (existingIdx >= 0) {
        state.practiceExercises[existingIdx] = finalExToKeep;
      } else {
        state.practiceExercises.push(finalExToKeep);
      }
      if (!ui.practiceDirtyMap) ui.practiceDirtyMap = {};
      ui.practiceDirtyMap[exId] = true;
      practiceRevisionMap[exId] = (practiceRevisionMap[exId] || 0) + 1;
      hydratedIds.push(finalExToKeep.title || exId);
      syncKeys.push(exId);
      if ((Number(rec.savedAt) || 0) > newestTime) {
        newestTime = Number(rec.savedAt) || 0;
        newestId = exId;
      }
    });

    if (syncKeys.length === 0) return false;
    if (newestId) {
      ui.selectedPracticeExId = newestId;
    }
    window.StudySnapStore.saveState(state);
    try {
      renderTeacherPracticeTab();
    } catch (renderErr) {
      if (typeof console !== 'undefined' && console.error) {
        console.error('renderTeacherPracticeTab after backup restore failed:', renderErr);
      }
    }
    showToast('Đã khôi phục bản nháp chưa lưu của "' + hydratedIds[0] + '" và đang tự động đồng bộ...');

    syncKeys.forEach(function (exId) {
      runPracticeAutoSave(exId);
    });
    return true;
  }

  window.__ssHasUnsavedDraftProtection = function () {
    const dirtyMap = ui.practiceDirtyMap || {};
    const hasDirty = Object.keys(dirtyMap).some(function (id) { return Boolean(dirtyMap[id]); });
    const activeListeningRec = Boolean(document.querySelector('[data-ls-audio-rec][data-recording="1"]'));
    return Boolean(hasDirty || ui.isTeacherRecording || activeListeningRec || ui.activeTab === 'practice');
  };

  window.__ssBeforeSessionExpire = function () {
    const activeEx = getActivePracticeExercise();
    if (activeEx && ui.activeTab === 'practice' && typeof collectExerciseFromDom === 'function') {
      collectExerciseFromDom();
      persistPracticeBackupToLocal(activeEx);
    }
    (state.practiceExercises || []).forEach(function (ex) {
      if (ex && isPracticeExerciseDirty(ex.exercise_id)) {
        persistPracticeBackupToLocal(ex);
      }
    });
  };

  window.__ssNotifySessionExpiredSilent = function () {
    window.__ssBeforeSessionExpire();
    practiceSessionExpiredFlag = true;
    const activeEx = getActivePracticeExercise();
    if (activeEx) {
      practiceAutoSaveState.statusByExId[activeEx.exercise_id] = { state: 'session_expired', timeLabel: '' };
    }
    updatePracticeDraftStatusUi(activeEx);
    showToast('Phiên Giáo viên đã hết hạn — bản soạn & file nghe vẫn đang giữ an toàn trên máy!');
  };

  function savePracticeDraftLocally(ex) {
    if (!ex) return;
    if (!Array.isArray(state.practiceExercises)) state.practiceExercises = [];
    let totalScore = 0;
    (ex.sections || []).forEach(function (s) {
      totalScore += Number(s.max_score || 0);
    });
    ex.total_score = totalScore;
    const idx = state.practiceExercises.findIndex(function (e) {
      return e.exercise_id === ex.exercise_id;
    });
    if (idx >= 0) {
      state.practiceExercises[idx] = ex;
    } else {
      state.practiceExercises.push(ex);
    }
    if (window.StudySnapStore.syncLinkedPracticeAssignments) {
      window.StudySnapStore.syncLinkedPracticeAssignments(state, ex);
    }
    markPracticeExerciseDirty(ex, true);
  }

  async function flushPendingPracticeDraft(ex, triggerBtn) {
    if (!ex || !isPracticeExerciseDirty(ex.exercise_id)) {
      return { ok: true, skipped: true };
    }
    cancelPracticeAutoSaveTimer(ex.exercise_id);
    const activeEx = getActivePracticeExercise();
    if (activeEx && activeEx.exercise_id === ex.exercise_id) {
      collectExerciseFromDom();
    }
    const res = await runWithLoading(
      triggerBtn || null,
      'Đang đồng bộ bản nháp đề...',
      async function () {
        return await window.StudySnapStore.savePracticeExercise(state, ex);
      },
      {
        title: 'Đang lưu thay đổi đề trước khi tiếp tục...',
        desc: 'Hệ thống đang đồng bộ các câu hỏi vừa chỉnh sửa lên máy chủ trước khi giao cho lớp.'
      }
    );
    if (!res || res.ok !== false) {
      clearPracticeExerciseDirty(ex.exercise_id);
    } else if (res && res.sessionExpired && typeof window.__ssNotifySessionExpiredSilent === 'function') {
      window.__ssNotifySessionExpiredSilent();
    }
    return res;
  }

  function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const toast = document.getElementById('toast-banner');
    const text = document.getElementById('toast-message');
    if (!toast || !text) return;
    text.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(window.__teacherToastTimer);
    window.__teacherToastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 3400);
  }

  async function runWithLoading(btnOrList, loadingLabel, asyncFn, overlayOpts) {
    const loading = window.StudySnapLoading;
    if (!loading) return await asyncFn();
    const wrapped = overlayOpts
      ? function () {
          return loading.withOverlay(overlayOpts.title, overlayOpts.desc, asyncFn);
        }
      : asyncFn;
    if (btnOrList) {
      return await loading.withButtonLoading(btnOrList, loadingLabel, wrapped);
    }
    return await wrapped();
  }

  function getSubmissionAttempts(assignmentId, studentId) {
    const list = (state.submissions || []).filter(function (s) {
      return String(s.assignment_id) === String(assignmentId) && String(s.student_id) === String(studentId);
    });
    if (list.length <= 1) return list;
    return list
      .map(function (sub, idx) {
        return { sub: sub, idx: idx };
      })
      .sort(function (a, b) {
        const attA = Math.max(1, Number(a.sub.attempt_number || 1) || 1);
        const attB = Math.max(1, Number(b.sub.attempt_number || 1) || 1);
        if (attA !== attB) return attA - attB;
        return a.idx - b.idx;
      })
      .map(function (item) {
        return item.sub;
      });
  }

  function findSubmission(assignmentId, studentId) {
    const attempts = getSubmissionAttempts(assignmentId, studentId);
    return attempts.length ? attempts[attempts.length - 1] : null;
  }

  function findSubmissionById(assignmentId, studentId, submissionId) {
    const attempts = getSubmissionAttempts(assignmentId, studentId);
    if (!attempts.length) return null;
    if (submissionId) {
      const exact = attempts.find(function (s) {
        return String(s.submission_id) === String(submissionId);
      });
      if (exact) return exact;
    }
    return attempts[attempts.length - 1];
  }

  function findStudent(studentId) {
    return state.students.find(function (s) {
      return String(s.student_id) === String(studentId);
    });
  }

  function findAssignment(assignmentId) {
    return state.assignments.find(function (a) {
      return String(a.assignment_id) === String(assignmentId);
    });
  }

  function isVocabAssignment(asg) {
    return Boolean(asg && String(asg.require_media || '').trim().toLowerCase() === 'vocab');
  }

  function isPracticeAssignment(asg) {
    return Boolean(asg && String(asg.require_media || '').trim().toLowerCase() === 'practice');
  }

  function isNonVocabAssignment(asg) {
    return !isVocabAssignment(asg) && !isPracticeAssignment(asg);
  }

  function slugifyLessonId(rawTitle) {
    if (window.StudySnapStore && typeof window.StudySnapStore.slugifyLessonId === 'function') {
      return window.StudySnapStore.slugifyLessonId(rawTitle);
    }
    const clean = String(rawTitle || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return clean || 'bai-1';
  }

  function extractShortLessonTag(lessonId, title) {
    if (window.StudySnapStore && typeof window.StudySnapStore.extractShortLessonTag === 'function') {
      return window.StudySnapStore.extractShortLessonTag(lessonId, title);
    }
    const raw = String(title || lessonId || '').trim();
    const match = raw.match(/^(Bài\s*\d+)/i);
    if (match) return match[1];
    return raw.length > 20 ? raw.slice(0, 19) + '…' : (raw || 'Bài học');
  }

  function getLessons() {
    if (window.StudySnapStore && typeof window.StudySnapStore.getSyncedLessons === 'function') {
      return window.StudySnapStore.getSyncedLessons(state);
    }
    return [];
  }

  function isBuiltInVocabBankKey(key) {
    const k = String(key || '').trim();
    return k === 'hsk-1' || k === 'hsk-2' || k === 'hsk-3';
  }

  function getDefaultVocabLessonKey() {
    return 'hsk-1';
  }

  function renderPracticeLessonTagDatalist() {
    const dl = document.getElementById('practice-lesson-tag-datalist');
    if (!dl) return;
    const seen = {};
    const tags = [];
    const pushTag = function (val) {
      const t = String(val || '').trim();
      const key = t.toLowerCase();
      if (!t || seen[key]) return;
      seen[key] = true;
      tags.push(t);
    };
    (state.practiceExercises || []).forEach(function (ex) {
      if (ex && ex.lesson_tag) pushTag(ex.lesson_tag);
    });
    dl.innerHTML = tags.map(function (t) {
      return '<option value="' + escapeHtml(t) + '"></option>';
    }).join('');
  }

  function resolveOrCreateCustomLesson(rawTitle) {
    const title = String(rawTitle || '').trim();
    if (!title) return null;
    const existing = getLessons();
    const matched = existing.find(function (l) {
      return l.title.trim().toLowerCase() === title.toLowerCase() || String(l.tag || '').trim().toLowerCase() === title.toLowerCase();
    });
    if (matched) return matched;

    let candidateId = slugifyLessonId(title);
    const used = existing.map(function (l) { return l.lesson_id; });
    if (used.indexOf(candidateId) !== -1) {
      candidateId = candidateId + '-' + String(Date.now()).slice(-4);
    }
    const created = {
      lesson_id: candidateId,
      title: title,
      tag: extractShortLessonTag(candidateId, title),
      isCustom: true
    };
    if (!Array.isArray(state.lessons)) state.lessons = [];
    state.lessons = state.lessons.filter(function (l) { return Boolean(l && l.isCustom === true); });
    state.lessons.push(created);
    window.StudySnapStore.saveState(state);
    return created;
  }

  function isValidRealClassName(name) {
    const clean = String(name || '').trim();
    if (!clean) return false;
    const lower = clean.toLowerCase();
    return (
      lower !== 'all' &&
      lower !== 'unassigned' &&
      lower !== 'chưa xếp lớp' &&
      lower !== 'chua xep lop'
    );
  }

  function getAvailableClasses() {
    const classes = [];
    const seen = new Set();
    function pushClass(rawName) {
      const c = String(rawName || '').trim();
      if (!isValidRealClassName(c)) return;
      const key = c.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      classes.push(c);
    }
    if (Array.isArray(state.classes)) {
      state.classes.forEach(function (cls) {
        pushClass(cls && cls.class_name);
      });
    }
    (state.students || []).forEach(function (st) {
      pushClass(st && st.class_name);
    });
    (state.assignments || []).forEach(function (asg) {
      pushClass(asg && asg.class_name);
    });
    return classes;
  }

  function generateNextUsername() {
    let maxNum = 0;
    (state.students || []).forEach(function (st) {
      const u = (st.username || st.student_id || '').toLowerCase();
      const match = u.match(/^hs(\d+)$/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    let counter = Math.max(maxNum + 1, (state.students || []).length + 1);
    let candidate = 'hs' + String(counter).padStart(2, '0');
    while ((state.students || []).some(function (s) {
      return (s.username || s.student_id || '').toLowerCase() === candidate;
    })) {
      counter++;
      candidate = 'hs' + String(counter).padStart(2, '0');
    }
    return candidate;
  }

  function generateNextStudentId() {
    let maxNum = 0;
    (state.students || []).forEach(function (st) {
      const m = String(st.student_id || '').trim().match(/^HS(\d+)$/i);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    let counter = Math.max(maxNum + 1, (state.students || []).length + 1);
    let candidate = 'HS' + String(counter).padStart(2, '0');
    while ((state.students || []).some(function (s) {
      return String(s.student_id || '').trim().toUpperCase() === candidate;
    })) {
      counter++;
      candidate = 'HS' + String(counter).padStart(2, '0');
    }
    return candidate;
  }

  function generateRandomPassword() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  function getFilteredStudents() {
    if (!ui.selectedClass || ui.selectedClass === 'all') {
      return state.students;
    }
    return state.students.filter(function (st) {
      return (st.class_name || '').trim() === ui.selectedClass;
    });
  }

  function getFilteredAssignments(ignoreSessionFilter) {
    let list = (state.assignments || []).filter(isNonVocabAssignment);
    if (ui.selectedClass && ui.selectedClass !== 'all') {
      list = list.filter(function (asg) {
        return !asg.class_name || asg.class_name === 'all' || asg.class_name.trim() === ui.selectedClass;
      });
    }
    if (!ignoreSessionFilter && ui.gradingSessionFilter && ui.gradingSessionFilter !== 'all') {
      list = list.filter(function (asg) {
        return (asg.session_tag || 'Buổi 1').trim() === ui.gradingSessionFilter;
      });
    }
    return list;
  }

  function renderSummaryStats() {
    const profilePill = document.getElementById('teacher-profile-pill');
    if (profilePill) {
      profilePill.textContent = currentUser.full_name + ' • Giáo viên';
    }

    const students = getFilteredStudents();
    const assignments = getFilteredAssignments();
    const totalExpected = students.length * assignments.length;
    let submittedOrGraded = 0;
    let gradedWithFeedback = 0;
    let missingCount = 0;

    students.forEach(function (st) {
      assignments.forEach(function (asg) {
        const sub = findSubmission(asg.assignment_id, st.student_id);
        if (sub && (sub.status === 'submitted' || sub.status === 'graded' || sub.status === 'resubmit_required')) {
          submittedOrGraded++;
          if (sub.status === 'graded' || sub.status === 'resubmit_required' || sub.teacher_comment || sub.teacher_voice_url) {
            gradedWithFeedback++;
          }
        } else {
          missingCount++;
        }
      });
    });

    const elStudents = document.getElementById('stat-total-students');
    const elSubmitted = document.getElementById('stat-submitted-count');
    const elMissing = document.getElementById('stat-missing-count');
    const elGraded = document.getElementById('stat-graded-count');

    if (elStudents) {
      elStudents.textContent = ui.selectedClass === 'all'
        ? students.length + ' học sinh'
        : students.length + ' học sinh';
    }
    if (elSubmitted) elSubmitted.textContent = submittedOrGraded + '/' + totalExpected;
    if (elMissing) elMissing.textContent = String(missingCount);
    if (elGraded) elGraded.textContent = String(gradedWithFeedback);
  }

  function renderClassAssignOptions(selectEl, includeUnassigned) {
    if (!selectEl) return;
    const prevVal = selectEl.value;
    const availableClasses = getAvailableClasses();
    const opts = ['<option value="all">Tất cả các lớp học</option>']
      .concat(availableClasses.map(function (cls) {
        return '<option value="' + escapeHtml(cls) + '">' + escapeHtml(cls) + '</option>';
      }));
    if (includeUnassigned) {
      opts.push('<option value="unassigned">Chưa giao (Lưu nháp để giao sau)</option>');
    }
    selectEl.innerHTML = opts.join('');
    if (prevVal && Array.from(selectEl.options).some(function (o) { return o.value === prevVal; })) {
      selectEl.value = prevVal;
    }
  }

  function renderSessionManager() {
    const picker = document.getElementById('manage-session-picker');
    const checklist = document.getElementById('session-subtasks-checklist');
    const targetClassSelect = document.getElementById('assign-selected-target-class');
    const newAsgClassSelect = document.getElementById('new-asg-class');
    const hiddenSessionInput = document.getElementById('new-asg-session');

    // 1. Gather all unique sessions (BVN Ghi âm & Video + các buổi mới tạo chưa có BVN)
    const nonVocabAsgs = (state.assignments || []).filter(isNonVocabAssignment);
    const sessions = [];
    const appendSessionUnique = function (name) {
      const s = String(name || '').trim();
      if (s && sessions.indexOf(s) === -1) sessions.push(s);
    };
    nonVocabAsgs.forEach(function (a) {
      appendSessionUnique(a.session_tag || 'Buổi 1');
    });
    (ui.customSessions || []).forEach(appendSessionUnique);
    if (sessions.length === 0) appendSessionUnique('Buổi 1');
    if (sessions.indexOf(ui.manageSelectedSession) === -1 && sessions.length > 0) {
      ui.manageSelectedSession = sessions[0];
    }
    if (hiddenSessionInput) {
      hiddenSessionInput.value = ui.manageSelectedSession;
    }

    if (picker) {
      picker.innerHTML = sessions.map(function (s) {
        const count = nonVocabAsgs.filter(function (a) { return (a.session_tag || 'Buổi 1').trim() === s; }).length;
        const sel = s === ui.manageSelectedSession ? ' selected' : '';
        return '<option value="' + escapeHtml(s) + '"' + sel + '>' + escapeHtml(s) + ' (' + count + ' BVN)</option>';
      }).join('');
      picker.value = ui.manageSelectedSession;
      syncSearchableSelect(picker);
    }

    // 2. Render subtasks in selected session
    const subtasks = nonVocabAsgs.filter(function (a) {
      return (a.session_tag || 'Buổi 1').trim() === ui.manageSelectedSession;
    });

    if (checklist) {
      if (subtasks.length === 0) {
        checklist.innerHTML = '<div style="padding:14px;text-align:center;color:var(--color-muted-foreground);font-size:0.875rem;">Buổi học này chưa có BVN nào. Hãy nhập ở form bên dưới để tạo BVN mới!</div>';
      } else {
        checklist.innerHTML = subtasks.map(function (asg) {
          const clsRaw = String(asg.class_name || '').trim();
          const isUnassigned = !clsRaw || clsRaw.toLowerCase() === 'unassigned';
          const clsLabel = isUnassigned
            ? 'Chưa giao (Đã hủy)'
            : (clsRaw === 'all' ? 'Tất cả các lớp' : clsRaw);
          const badgeClass = isUnassigned ? 'status-badge status-unassigned' : 'status-badge';
          const badgeStyle = isUnassigned
            ? ''
            : ' style="background:var(--color-primary-light);color:var(--color-primary-deep);font-weight:700;"';

          const reqMediaRaw = String(asg.require_media || 'audio_or_video').trim().toLowerCase();
          const reqMediaSelectHtml = reqMediaRaw !== 'practice'
            ? ('<select class="asg-media-select" data-asg-media-select="' + escapeHtml(asg.assignment_id) + '" aria-label="Loại bài nộp yêu cầu">' +
                '<option value="audio_or_video"' + (reqMediaRaw === 'audio_or_video' ? ' selected' : '') + '>Audio / Video</option>' +
                '<option value="image"' + (reqMediaRaw === 'image' ? ' selected' : '') + '>Ảnh bài làm</option>' +
                '<option value="audio_video_image"' + ((reqMediaRaw === 'audio_video_image' || reqMediaRaw === 'any') ? ' selected' : '') + '>Audio / Video / Ảnh</option>' +
              '</select>')
            : '';

          return (
            '<div class="asg-check-item">' +
              '<div class="asg-check-left">' +
                '<input type="checkbox" class="asg-subtask-check" data-asg-id="' + escapeHtml(asg.assignment_id) + '" checked>' +
                '<div class="asg-check-info">' +
                  '<div class="asg-check-title">' +
                    '<span style="color:var(--color-primary);">' + escapeHtml(asg.lesson_tag || 'BVN') + ':</span> ' +
                    escapeHtml(asg.title) +
                  '</div>' +
                  '<div class="asg-check-meta">' +
                    '<span class="' + badgeClass + '"' + badgeStyle + '>' + escapeHtml(clsLabel) + '</span>' +
                    '<span class="tabular-nums">Hạn: ' + escapeHtml(asg.due_date || 'Chưa đặt') + '</span>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="asg-item-actions">' +
                reqMediaSelectHtml +
                (isUnassigned
                  ? ''
                  : '<button type="button" class="btn btn-outline btn-sm" data-unassign-asg-item="' + escapeHtml(asg.assignment_id) + '" title="Hủy giao BVN này khỏi lớp nhưng vẫn giữ BVN">' +
                      'Hủy giao' +
                    '</button>') +
                '<button type="button" class="btn-danger-outline btn-sm" data-delete-asg-item="' + escapeHtml(asg.assignment_id) + '" title="Xóa BVN này">' +
                  'Xóa' +
                '</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');

        checklist.querySelectorAll('[data-asg-media-select]').forEach(function (selEl) {
          selEl.addEventListener('change', async function () {
            const asgId = selEl.getAttribute('data-asg-media-select');
            const nextType = selEl.value;
            if (!asgId || !nextType) return;
            selEl.disabled = true;
            const res = await window.StudySnapStore.updateAssignmentRequireMedia(state, asgId, nextType);
            selEl.disabled = false;
            if (!res || !res.ok) {
              showToast((res && res.error) || 'Không thể đổi loại hình nộp bài lúc này.');
              renderSessionManager();
              return;
            }
            const typeText = nextType === 'image' ? 'Ảnh bài làm' : (nextType === 'audio_video_image' ? 'Audio / Video / Ảnh' : 'Audio / Video');
            showToast('Đã chuyển yêu cầu nộp bài sang "' + typeText + '"!');
            renderGradingPanel();
          });
        });

        checklist.querySelectorAll('[data-unassign-asg-item]').forEach(function (btn) {
          btn.addEventListener('click', async function () {
            const asgId = btn.getAttribute('data-unassign-asg-item');
            const targetAsg = state.assignments.find(function (a) { return a.assignment_id === asgId; });
            const title = targetAsg ? targetAsg.title : asgId;
            const clsName = targetAsg && targetAsg.class_name === 'all'
              ? 'Tất cả các lớp'
              : ((targetAsg && targetAsg.class_name) || 'lớp học');
            if (!confirm('Hủy giao BVN "' + title + '" khỏi "' + clsName + '"?\n(Nội dung BVN và bài nộp cũ của học sinh vẫn được giữ lại.)')) {
              return;
            }
            const res = await runWithLoading(btn, 'Đang hủy...', async function () {
              return await window.StudySnapStore.unassignExercises(state, [asgId]);
            });
            if (!res || !res.ok) {
              alert((res && res.error) || 'Không thể hủy giao BVN lúc này. Vui lòng thử lại.');
              return;
            }
            showToast('Đã hủy giao BVN "' + title + '" khỏi ' + clsName + '!');
            renderAll();
          });
        });

        checklist.querySelectorAll('[data-delete-asg-item]').forEach(function (btn) {
          btn.addEventListener('click', async function () {
            const asgId = btn.getAttribute('data-delete-asg-item');
            const targetAsg = state.assignments.find(function (a) { return a.assignment_id === asgId; });
            const title = targetAsg ? targetAsg.title : asgId;
            if (!confirm('Chuyển BVN "' + title + '" (cùng các bài nộp liên quan) vào Kho lưu trữ?\n\nCô có thể khôi phục lại bất kỳ lúc nào khi cần.')) return;
            await runWithLoading(btn, 'Đang lưu trữ...', async function () {
              await window.StudySnapStore.deleteAssignment(state, asgId);
            });
            showToast('Đã chuyển BVN vào Kho lưu trữ!');
            renderAll();
          });
        });
      }
    }

    // 3. Populate class selects
    renderClassAssignOptions(targetClassSelect, false);
    renderClassAssignOptions(newAsgClassSelect, true);
  }

  function isRealTeacherVoiceUrl(url) {
    const clean = String(url || '').trim();
    if (!clean) return false;
    if (clean.indexOf('demo:') === 0) return false;
    return true;
  }

  function resetGradingDraftInputs(preserveSubmissionSelection, keepDiscardedNotice) {
    if (ui.teacherDraftVoice && ui.teacherDraftVoice.historyId && window.StudySnapVoiceHistory) {
      window.StudySnapVoiceHistory.markStatus(ui.teacherDraftVoice.historyId, 'unsaved_switch').then(function () {
        if (typeof renderTeacherVoiceHistoryPanel === 'function') renderTeacherVoiceHistoryPanel();
      });
    }
    ui.teacherDraftVoice = null;
    if (!keepDiscardedNotice) {
      ui.lastDiscardedVoiceId = null;
    }
    if (!preserveSubmissionSelection) {
      ui.gradingSubmissionId = null;
    }
    const scoreInp = document.getElementById('teacher-score-input');
    const commentInp = document.getElementById('teacher-comment-input');
    if (scoreInp && scoreInp.dataset) {
      scoreInp.dataset.userEdited = '0';
      scoreInp.dataset.loadedSubKey = '';
    }
    if (commentInp && commentInp.dataset) {
      commentInp.dataset.userEdited = '0';
      commentInp.dataset.loadedSubKey = '';
    }
    const timerEl = document.getElementById('teacher-record-timer');
    if (timerEl) timerEl.textContent = '00:00';
  }

  function formatVoiceHistoryStatusBadge(statusKey) {
    const k = String(statusKey || 'draft');
    if (k === 'discarded') {
      return '<span class="status-badge status-resubmit">Vừa hủy nháp</span>';
    }
    if (k === 'replaced') {
      return '<span class="status-badge status-submitted">Thu trước đó</span>';
    }
    if (k === 'unsaved_switch' || k === 'draft_switched') {
      return '<span class="status-badge status-submitted">Chưa lưu khi chuyển bài</span>';
    }
    if (k === 'saved') {
      return '<span class="status-badge status-graded">Đã lưu phản hồi</span>';
    }
    return '<span class="status-badge" style="background:var(--sky-lt);color:var(--sky-dark);border:1px solid var(--sky-border);">Đang dùng làm nháp</span>';
  }

  function renderTeacherVoiceHistoryPanel() {
    const slot = document.getElementById('teacher-voice-history-slot');
    if (!slot) return;
    const store = window.StudySnapVoiceHistory;
    if (!store || typeof store.listCached !== 'function') {
      slot.innerHTML = '';
      return;
    }
    const allItems = store.listCached() || [];
    if (allItems.length === 0) {
      slot.innerHTML = '';
      return;
    }

    const curStuId = String(ui.gradingStudentId || '');
    const curAsgId = String(ui.gradingAssignmentId || '');
    const matchingCurrent = allItems.filter(function (it) {
      return it && it.studentId === curStuId && it.assignmentId === curAsgId;
    });
    const activeFilter = ui.voiceHistoryFilter === 'current' && matchingCurrent.length > 0 ? 'current' : 'all';
    const visibleItems = activeFilter === 'current' ? matchingCurrent : allItems;
    const isOpen = Boolean(ui.voiceHistoryOpen);

    const historySvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l4 2"></path></svg>';
    const restoreSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 14 4 9 9 4"></polyline><path d="M20 20v-7a4 4 0 0 0-4-4H4"></path></svg>';
    const trashSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';

    let bodyHtml = '';
    if (isOpen) {
      const rowsHtml = visibleItems.map(function (it) {
        const isCurrentlyLoaded = Boolean(ui.teacherDraftVoice && ui.teacherDraftVoice.historyId === it.id);
        const contextLabel = (it.studentName || it.studentId || 'Học sinh') +
          (it.assignmentTitle ? (' • ' + it.assignmentTitle) : '');
        return (
          '<div class="teacher-voice-history-row">' +
            '<div class="teacher-voice-history-meta">' +
              '<div>' +
                '<strong>' + escapeHtml(contextLabel) + '</strong>' +
                '<span class="tabular-nums" style="margin-left:8px;">' + escapeHtml(it.createdLabel || '') + ' (' + escapeHtml(it.duration || '00:01') + ')</span>' +
              '</div>' +
              formatVoiceHistoryStatusBadge(isCurrentlyLoaded ? 'draft' : it.status) +
            '</div>' +
            window.StudySnapAudio.renderVoicePlayer({
              id: 'vh-player-' + it.id,
              url: it.dataUrl,
              duration: it.duration || '00:15',
              label: 'Bản thu ' + (it.createdLabel || ''),
              fallbackText: '',
              lang: 'vi-VN',
              compact: true,
              variant: 'teacher',
              requireRealAudio: true
            }) +
            '<div class="teacher-voice-history-actions">' +
              (isCurrentlyLoaded
                ? '<span style="font-size:0.75rem;font-weight:700;color:var(--color-success-text);">Đang nạp sẵn trong ô nháp</span>'
                : '<button type="button" class="btn btn-secondary btn-xs" data-restore-voice-history="' + escapeHtml(it.id) + '">' +
                    restoreSvg + '<span>Khôi phục bản này</span>' +
                  '</button>') +
              '<button type="button" class="btn-danger-outline btn-xs" data-delete-voice-history="' + escapeHtml(it.id) + '" title="Xóa khỏi lịch sử">' +
                trashSvg + '<span>Xóa</span>' +
              '</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      bodyHtml =
        '<div class="teacher-voice-history-body">' +
          '<div class="teacher-voice-history-toolbar">' +
            '<div class="teacher-voice-history-filters">' +
              (matchingCurrent.length > 0
                ? '<button type="button" class="filter-pill' + (activeFilter === 'current' ? ' is-active' : '') + '" data-vh-filter="current">Bài này (' + matchingCurrent.length + ')</button>'
                : '') +
              '<button type="button" class="filter-pill' + (activeFilter === 'all' ? ' is-active' : '') + '" data-vh-filter="all">Tất cả (' + allItems.length + ')</button>' +
            '</div>' +
            '<button type="button" class="btn-danger-outline btn-xs" id="btn-clear-teacher-voice-history">Xóa hết lịch sử</button>' +
          '</div>' +
          '<div class="teacher-voice-history-list">' + rowsHtml + '</div>' +
        '</div>';
    }

    slot.innerHTML =
      '<div class="teacher-voice-history-wrap">' +
        '<button type="button" class="teacher-voice-history-toggle" id="btn-toggle-teacher-voice-history" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
          '<span class="teacher-voice-history-title">' +
            historySvg +
            '<span>Lịch sử Voice đã thu</span>' +
            '<span class="teacher-voice-history-count tabular-nums">' + allItems.length + ' bản</span>' +
          '</span>' +
          '<span style="font-size:0.8125rem;color:var(--color-muted-foreground);">' + (isOpen ? 'Thu gọn' : 'Mở danh sách') + '</span>' +
        '</button>' +
        bodyHtml +
      '</div>';
  }

  async function restoreTeacherVoiceFromHistory(historyId) {
    const store = window.StudySnapVoiceHistory;
    if (!store || !historyId) return false;
    const list = store.listCached() || [];
    const found = list.find(function (x) { return x && x.id === historyId; });
    if (!found || !found.dataUrl) {
      showToast('Không tìm thấy bản thu âm này trong lịch sử.');
      return false;
    }
    if (ui.teacherDraftVoice && ui.teacherDraftVoice.historyId && ui.teacherDraftVoice.historyId !== found.id) {
      await store.markStatus(ui.teacherDraftVoice.historyId, 'replaced');
    }
    ui.teacherDraftVoice = {
      dataUrl: found.dataUrl,
      mimeType: found.mimeType || 'audio/wav',
      duration: found.duration || '00:15',
      historyId: found.id
    };
    ui.lastDiscardedVoiceId = null;
    await store.markStatus(found.id, 'draft');
    const timerEl = document.getElementById('teacher-record-timer');
    if (timerEl) timerEl.textContent = found.duration || '00:15';
    renderGradingPanel();
    showToast('Đã khôi phục bản thu Voice (' + (found.duration || '') + '). Bạn có thể nghe lại hoặc bấm Lưu!');
    return true;
  }

  function compareSessionTagsAsc(a, b) {
    const na = String(a || '').match(/\d+/);
    const nb = String(b || '').match(/\d+/);
    const va = na ? parseInt(na[0], 10) : 999999;
    const vb = nb ? parseInt(nb[0], 10) : 999999;
    if (va !== vb) return va - vb;
    return String(a || '').localeCompare(String(b || ''), 'vi');
  }

  function stripSessionPrefix(rawTitle) {
    return String(rawTitle || '').replace(/^\[[^\]]+\]\s*/, '').trim() || String(rawTitle || '');
  }

  function getStudentAsgStatusSuffix(asg, st) {
    if (!asg || !st) return '';
    const attempts = getSubmissionAttempts(asg.assignment_id, st.student_id);
    const sub = attempts.length ? attempts[attempts.length - 1] : null;
    const attNum = sub ? Math.max(attempts.length, Number(sub.attempt_number || 1) || 1) : 0;
    const attTag = attNum > 1 ? (' (Lần ' + attNum + ')') : '';
    if (sub && sub.status === 'resubmit_required') {
      const sTxt = sub.score !== undefined && sub.score !== null && String(sub.score).trim() !== '' ? (' ' + String(sub.score).trim() + 'đ') : '';
      return ' • Cần nộp lại' + attTag + sTxt;
    }
    if (sub && (sub.status === 'graded' || (sub.score !== undefined && sub.score !== null && String(sub.score).trim() !== ''))) {
      const sTxt = sub.score !== undefined && sub.score !== null && String(sub.score).trim() !== '' ? (' ' + String(sub.score).trim() + 'đ') : '';
      return ' • Đã chữa' + attTag + sTxt;
    }
    if (sub && sub.status === 'submitted') return ' • Chờ chấm' + attTag;
    return ' • Chưa nộp';
  }

  function pickSmartAssignmentInList(list, st) {
    if (!Array.isArray(list) || list.length === 0) return null;
    if (!st) return list[0];
    const ungraded = list.find(function (a) {
      const sub = findSubmission(a.assignment_id, st.student_id);
      return sub && sub.status === 'submitted' && !sub.teacher_comment && !sub.teacher_voice_url && (!sub.score || String(sub.score).trim() === '');
    });
    if (ungraded) return ungraded;
    const submitted = list.find(function (a) {
      const sub = findSubmission(a.assignment_id, st.student_id);
      return sub && (sub.status === 'submitted' || sub.status === 'graded' || sub.status === 'resubmit_required');
    });
    return submitted || list[0];
  }

  const searchableCombos = typeof WeakMap === 'function' ? new WeakMap() : null;
  const enhancedSelectList = [];
  let comboDocClickBound = false;

  function normalizeComboSearchText(raw) {
    let s = String(raw || '').trim().toLowerCase();
    if (typeof s.normalize === 'function') {
      s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    return s.replace(/đ/g, 'd');
  }

  function extractNativeSelectItems(selectEl) {
    const items = [];
    if (!selectEl) return items;
    const childNodes = Array.from(selectEl.children || []);
    if (childNodes.length > 0) {
      childNodes.forEach(function (node) {
        const tag = String(node.tagName || '').toUpperCase();
        if (tag === 'OPTGROUP') {
          const grpLabel = node.getAttribute('label') || '';
          const grpChildren = Array.from(node.children || []).map(function (opt) {
            return {
              type: 'option',
              value: opt.value !== undefined ? opt.value : (opt.getAttribute('value') || ''),
              label: opt.textContent || '',
              group: grpLabel,
              disabled: Boolean(opt.disabled)
            };
          });
          if (grpChildren.length > 0) {
            items.push({ type: 'group', label: grpLabel, children: grpChildren });
          }
        } else if (tag === 'OPTION') {
          items.push({
            type: 'option',
            value: node.value !== undefined ? node.value : (node.getAttribute('value') || ''),
            label: node.textContent || '',
            group: '',
            disabled: Boolean(node.disabled)
          });
        }
      });
      return items;
    }
    Array.from(selectEl.options || []).forEach(function (opt) {
      items.push({
        type: 'option',
        value: opt.value !== undefined ? opt.value : '',
        label: opt.textContent || '',
        group: '',
        disabled: Boolean(opt.disabled)
      });
    });
    return items;
  }

  function getSelectedOptionLabelFromSelect(selectEl) {
    if (!selectEl) return '';
    const opts = Array.from(selectEl.options || []);
    const matched = opts.find(function (o) { return o.value === selectEl.value; }) || opts[0];
    return matched ? (matched.textContent || '') : '';
  }

  function closeAllSearchableCombos(exceptCombo) {
    enhancedSelectList.forEach(function (entry) {
      if (exceptCombo && entry.wrap === exceptCombo) return;
      entry.isOpen = false;
      entry.wrap.classList.remove('is-open');
      entry.menu.hidden = true;
      entry.trigger.setAttribute('aria-expanded', 'false');
    });
  }

  function renderComboOptionRows(entry) {
    const query = normalizeComboSearchText(entry.searchInput.value);
    const compactQuery = query.replace(/\s+/g, '');
    function matchesComboText(raw) {
      if (!query) return true;
      const norm = normalizeComboSearchText(raw);
      if (norm.indexOf(query) !== -1) return true;
      return compactQuery.length >= 2 && norm.replace(/\s+/g, '').indexOf(compactQuery) !== -1;
    }
    const items = extractNativeSelectItems(entry.selectEl);
    const currentVal = entry.selectEl.value;
    entry.listEl.innerHTML = '';
    const renderedButtons = [];

    function appendOptionBtn(opt) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ss-combo-option' + (opt.value === currentVal ? ' is-selected' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', opt.value === currentVal ? 'true' : 'false');
      btn.setAttribute('data-value', opt.value);
      if (opt.disabled) btn.disabled = true;

      const txt = document.createElement('span');
      txt.className = 'ss-combo-option-text';
      txt.textContent = opt.label;
      btn.appendChild(txt);

      if (opt.value === currentVal) {
        const chk = document.createElement('span');
        chk.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
        btn.appendChild(chk);
      }

      btn.addEventListener('click', function () {
        if (opt.disabled) return;
        entry.selectEl.value = opt.value;
        entry.triggerText.textContent = opt.label;
        closeAllSearchableCombos(null);
        try {
          entry.selectEl.dispatchEvent(new Event('change', { bubbles: true }));
        } catch (e) {}
      });

      entry.listEl.appendChild(btn);
      renderedButtons.push(btn);
    }

    items.forEach(function (item) {
      if (item.type === 'group') {
        const groupMatch = query && matchesComboText(item.label);
        const matchedChildren = item.children.filter(function (ch) {
          return !query || groupMatch || matchesComboText(ch.label);
        });
        if (matchedChildren.length > 0) {
          const hdr = document.createElement('div');
          hdr.className = 'ss-combo-group-label';
          hdr.textContent = item.label;
          entry.listEl.appendChild(hdr);
          matchedChildren.forEach(appendOptionBtn);
        }
      } else {
        if (!query || matchesComboText(item.label)) {
          appendOptionBtn(item);
        }
      }
    });

    if (renderedButtons.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'ss-combo-empty';
      emptyEl.textContent = 'Không tìm thấy kết quả phù hợp';
      entry.listEl.appendChild(emptyEl);
    }

    entry.highlightIndex = -1;
    entry.renderedButtons = renderedButtons;
    entry.clearBtn.hidden = !entry.searchInput.value;
  }

  function enhanceSearchableSelect(selectEl) {
    if (!selectEl || !selectEl.parentNode || typeof document.createElement !== 'function') return null;
    if (searchableCombos && searchableCombos.has(selectEl)) {
      return searchableCombos.get(selectEl);
    }
    const probe = document.createElement('div');
    if (!probe || !probe.classList || typeof probe.appendChild !== 'function') return null;
    if (typeof selectEl.parentNode.insertBefore !== 'function') return null;

    const placeholder = selectEl.getAttribute('data-searchable-select') || 'Tìm kiếm...';
    const isInline = Boolean(
      (selectEl.style && selectEl.style.width === 'auto') ||
      (selectEl.closest && selectEl.closest('.class-selector-card'))
    );

    const wrap = document.createElement('div');
    wrap.className = 'ss-combo' +
      (isInline ? ' is-inline' : '') +
      (selectEl.getAttribute('data-wide-combo') === '1' ? ' is-wide-menu' : '');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'form-control ss-combo-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const triggerText = document.createElement('span');
    triggerText.className = 'ss-combo-trigger-text';
    triggerText.textContent = getSelectedOptionLabelFromSelect(selectEl) || placeholder;
    trigger.appendChild(triggerText);

    const chev = document.createElement('span');
    chev.className = 'ss-combo-chevron';
    chev.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>';
    trigger.appendChild(chev);

    const menu = document.createElement('div');
    menu.className = 'ss-combo-menu';
    menu.hidden = true;

    const searchWrap = document.createElement('div');
    searchWrap.className = 'ss-combo-search-wrap';

    const searchIcon = document.createElement('span');
    searchIcon.className = 'ss-combo-search-icon';
    searchIcon.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>';
    searchWrap.appendChild(searchIcon);

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'ss-combo-search';
    searchInput.placeholder = placeholder;
    searchInput.setAttribute('aria-label', placeholder);
    searchWrap.appendChild(searchInput);

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'ss-combo-clear';
    clearBtn.hidden = true;
    clearBtn.setAttribute('aria-label', 'Xóa từ khóa tìm kiếm');
    clearBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
    searchWrap.appendChild(clearBtn);

    const listEl = document.createElement('div');
    listEl.className = 'ss-combo-list';
    listEl.setAttribute('role', 'listbox');

    menu.appendChild(searchWrap);
    menu.appendChild(listEl);

    selectEl.parentNode.insertBefore(wrap, selectEl);
    wrap.appendChild(selectEl);
    wrap.appendChild(trigger);
    wrap.appendChild(menu);

    selectEl.classList.add('ss-native-select-hidden');
    selectEl.setAttribute('aria-hidden', 'true');
    selectEl.tabIndex = -1;

    const entry = {
      selectEl: selectEl,
      wrap: wrap,
      trigger: trigger,
      triggerText: triggerText,
      menu: menu,
      searchInput: searchInput,
      clearBtn: clearBtn,
      listEl: listEl,
      isOpen: false,
      highlightIndex: -1,
      renderedButtons: []
    };

    trigger.addEventListener('click', function () {
      const willOpen = !entry.isOpen;
      closeAllSearchableCombos(null);
      if (!willOpen) return;
      entry.isOpen = true;
      wrap.classList.add('is-open');
      menu.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      searchInput.value = '';
      renderComboOptionRows(entry);
      const selectedBtn = listEl.querySelector('.ss-combo-option.is-selected');
      if (selectedBtn && typeof selectedBtn.scrollIntoView === 'function') {
        selectedBtn.scrollIntoView({ block: 'nearest' });
      }
      setTimeout(function () {
        if (typeof searchInput.focus === 'function') searchInput.focus();
      }, 0);
    });

    searchInput.addEventListener('input', function () {
      renderComboOptionRows(entry);
    });

    clearBtn.addEventListener('click', function () {
      searchInput.value = '';
      renderComboOptionRows(entry);
      if (typeof searchInput.focus === 'function') searchInput.focus();
    });

    searchInput.addEventListener('keydown', function (ev) {
      const btns = entry.renderedButtons || [];
      if (ev.key === 'Escape') {
        closeAllSearchableCombos(null);
        if (typeof trigger.focus === 'function') trigger.focus();
        return;
      }
      if (ev.key === 'ArrowDown' && btns.length > 0) {
        ev.preventDefault();
        entry.highlightIndex = (entry.highlightIndex + 1) % btns.length;
        btns.forEach(function (b, idx) { b.classList.toggle('is-highlighted', idx === entry.highlightIndex); });
        if (typeof btns[entry.highlightIndex].scrollIntoView === 'function') {
          btns[entry.highlightIndex].scrollIntoView({ block: 'nearest' });
        }
      } else if (ev.key === 'ArrowUp' && btns.length > 0) {
        ev.preventDefault();
        entry.highlightIndex = entry.highlightIndex <= 0 ? btns.length - 1 : entry.highlightIndex - 1;
        btns.forEach(function (b, idx) { b.classList.toggle('is-highlighted', idx === entry.highlightIndex); });
        if (typeof btns[entry.highlightIndex].scrollIntoView === 'function') {
          btns[entry.highlightIndex].scrollIntoView({ block: 'nearest' });
        }
      } else if (ev.key === 'Enter' && btns.length > 0) {
        ev.preventDefault();
        const target = btns[entry.highlightIndex >= 0 ? entry.highlightIndex : 0];
        if (target && typeof target.click === 'function') target.click();
      }
    });

    if (!comboDocClickBound && typeof document !== 'undefined') {
      comboDocClickBound = true;
      document.addEventListener('click', function (ev) {
        const inCombo = ev.target && ev.target.closest ? ev.target.closest('.ss-combo') : null;
        if (!inCombo) {
          closeAllSearchableCombos(null);
        }
      });
    }

    if (searchableCombos) searchableCombos.set(selectEl, entry);
    enhancedSelectList.push(entry);
    return entry;
  }

  function syncSearchableSelect(selectEl) {
    if (!selectEl) return;
    if (selectEl.getAttribute && !selectEl.getAttribute('data-searchable-select')) return;
    const entry = (searchableCombos && searchableCombos.get(selectEl)) || enhanceSearchableSelect(selectEl);
    if (!entry) return;
    entry.triggerText.textContent = getSelectedOptionLabelFromSelect(selectEl) || '-- Chọn --';
    if (entry.isOpen) {
      renderComboOptionRows(entry);
    }
  }

  function syncAllSearchableSelects() {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    const selects = document.querySelectorAll('select[data-searchable-select]');
    Array.from(selects || []).forEach(function (sel) {
      syncSearchableSelect(sel);
    });
  }

  function renderGradingPanel() {
    const classFilter = document.getElementById('teacher-class-filter');
    const classBadge = document.getElementById('teacher-class-count-badge');
    const availableClasses = getAvailableClasses();
    if (ui.selectedClass !== 'all' && !availableClasses.some(function (c) { return c === ui.selectedClass; })) {
      ui.selectedClass = 'all';
    }
    const filteredStudents = getFilteredStudents();
    const filteredAssignments = getFilteredAssignments();

    if (classFilter) {
      const optionsHtml = ['<option value="all">Tất cả lớp học (' + state.students.length + ' học sinh)</option>'];
      availableClasses.forEach(function (cls) {
        const countInClass = state.students.filter(function (s) { return (s.class_name || '').trim() === cls; }).length;
        const sel = (cls === ui.selectedClass) ? ' selected' : '';
        optionsHtml.push('<option value="' + escapeHtml(cls) + '"' + sel + '>' + escapeHtml(cls) + ' (' + countInClass + ' HS)</option>');
      });
      classFilter.innerHTML = optionsHtml.join('');
      classFilter.value = ui.selectedClass;
    }

    if (classBadge) {
      if (ui.selectedClass === 'all') {
        classBadge.textContent = 'Toàn bộ ' + state.students.length + ' học sinh';
      } else {
        classBadge.textContent = ui.selectedClass + ' • ' + filteredStudents.length + ' học sinh';
      }
    }

    const sessionFilter = document.getElementById('teacher-grading-session-filter');
    if (sessionFilter) {
      const allClassAsgs = getFilteredAssignments(true);
      const sessions = [];
      allClassAsgs.forEach(function (asg) {
        const s = (asg.session_tag || 'Buổi 1').trim();
        if (s && sessions.indexOf(s) === -1) sessions.push(s);
      });
      const opts = ['<option value="all">Tất cả các buổi (' + allClassAsgs.length + ' BVN)</option>'];
      sessions.forEach(function (s) {
        const countInSession = allClassAsgs.filter(function (a) { return (a.session_tag || 'Buổi 1').trim() === s; }).length;
        const sel = s === ui.gradingSessionFilter ? ' selected' : '';
        opts.push('<option value="' + escapeHtml(s) + '"' + sel + '>' + escapeHtml(s) + ' (' + countInSession + ' BVN)</option>');
      });
      sessionFilter.innerHTML = opts.join('');
      sessionFilter.value = ui.gradingSessionFilter;
    }

    const newAsgClassSelect = document.getElementById('new-asg-class');
    renderClassAssignOptions(newAsgClassSelect, true);

    const hasStudent = filteredStudents.some(function (st) { return st.student_id === ui.gradingStudentId; });
    if (!hasStudent && filteredStudents.length > 0) {
      ui.gradingStudentId = filteredStudents[0].student_id;
    }
    const activeSt = findStudent(ui.gradingStudentId) || filteredStudents[0];

    const panelSessions = [];
    filteredAssignments.forEach(function (asg) {
      const s = (asg.session_tag || 'Buổi 1').trim();
      if (s && panelSessions.indexOf(s) === -1) panelSessions.push(s);
    });
    panelSessions.sort(compareSessionTagsAsc);
    const newestFirstSessions = panelSessions.slice().reverse();

    let activePanelSession = 'all';
    if (ui.gradingSessionFilter !== 'all') {
      activePanelSession = ui.gradingSessionFilter;
    } else if (ui.gradingPanelSession === 'all' && panelSessions.length > 1) {
      activePanelSession = 'all';
    } else if (ui.gradingPanelSession && panelSessions.indexOf(ui.gradingPanelSession) >= 0) {
      activePanelSession = ui.gradingPanelSession;
    } else if (newestFirstSessions.length > 0) {
      activePanelSession = newestFirstSessions[0];
    }
    ui.gradingPanelSession = activePanelSession;

    const cascadeAssignments = activePanelSession === 'all'
      ? filteredAssignments
      : filteredAssignments.filter(function (a) {
          return (a.session_tag || 'Buổi 1').trim() === activePanelSession;
        });

    const hasAsg = cascadeAssignments.some(function (asg) { return asg.assignment_id === ui.gradingAssignmentId; });
    if (!hasAsg && cascadeAssignments.length > 0) {
      const smartPicked = pickSmartAssignmentInList(cascadeAssignments, activeSt);
      ui.gradingAssignmentId = smartPicked ? smartPicked.assignment_id : cascadeAssignments[0].assignment_id;
    } else if (!hasAsg && filteredAssignments.length > 0) {
      ui.gradingAssignmentId = filteredAssignments[0].assignment_id;
    }

    const studentSelect = document.getElementById('grade-student-select');
    const gradeSessionSelect = document.getElementById('grade-session-select');
    const assignmentSelect = document.getElementById('grade-assignment-select');

    if (studentSelect) {
      studentSelect.innerHTML = filteredStudents.length > 0
        ? filteredStudents.map(function (st) {
            const sel = st.student_id === ui.gradingStudentId ? ' selected' : '';
            return '<option value="' + escapeHtml(st.student_id) + '"' + sel + '>' +
              escapeHtml(st.full_name) + ' (' + escapeHtml(st.student_id) + ' - ' + escapeHtml(st.class_name || 'Lớp') + ')</option>';
          }).join('')
        : '<option value="">-- Lớp này chưa có học sinh --</option>';
    }

    if (gradeSessionSelect) {
      if (panelSessions.length === 0) {
        gradeSessionSelect.innerHTML = '<option value="all">-- Chưa có buổi --</option>';
        gradeSessionSelect.value = 'all';
      } else if (ui.gradingSessionFilter !== 'all') {
        const cntLocked = filteredAssignments.length;
        gradeSessionSelect.innerHTML = '<option value="' + escapeHtml(activePanelSession) + '" selected>' +
          escapeHtml(activePanelSession + ' (' + cntLocked + ' bài)') + '</option>';
        gradeSessionSelect.value = activePanelSession;
      } else {
        const sessOpts = newestFirstSessions.map(function (sName) {
          const cnt = filteredAssignments.filter(function (a) { return (a.session_tag || 'Buổi 1').trim() === sName; }).length;
          const sel = sName === activePanelSession ? ' selected' : '';
          return '<option value="' + escapeHtml(sName) + '"' + sel + '>' + escapeHtml(sName + ' (' + cnt + ' bài)') + '</option>';
        });
        if (panelSessions.length > 1) {
          const selAll = activePanelSession === 'all' ? ' selected' : '';
          sessOpts.push('<option value="all"' + selAll + '>Tất cả (' + filteredAssignments.length + ' bài)</option>');
        }
        gradeSessionSelect.innerHTML = sessOpts.join('');
        gradeSessionSelect.value = activePanelSession;
      }
    }

    if (assignmentSelect) {
      if (cascadeAssignments.length === 0) {
        assignmentSelect.innerHTML = '<option value="">-- Không có BVN nào --</option>';
      } else if (activePanelSession === 'all' && panelSessions.length > 1) {
        assignmentSelect.innerHTML = newestFirstSessions.map(function (sName) {
          const inSess = cascadeAssignments.filter(function (a) { return (a.session_tag || 'Buổi 1').trim() === sName; });
          if (inSess.length === 0) return '';
          return '<optgroup label="' + escapeHtml(sName + ' (' + inSess.length + ' bài)') + '">' +
            inSess.map(function (asg) {
              const sel = asg.assignment_id === ui.gradingAssignmentId ? ' selected' : '';
              const label = stripSessionPrefix(asg.title) + getStudentAsgStatusSuffix(asg, activeSt);
              return '<option value="' + escapeHtml(asg.assignment_id) + '"' + sel + '>' + escapeHtml(label) + '</option>';
            }).join('') +
            '</optgroup>';
        }).join('');
      } else {
        assignmentSelect.innerHTML = cascadeAssignments.map(function (asg) {
          const sel = asg.assignment_id === ui.gradingAssignmentId ? ' selected' : '';
          const label = stripSessionPrefix(asg.title) + getStudentAsgStatusSuffix(asg, activeSt);
          return '<option value="' + escapeHtml(asg.assignment_id) + '"' + sel + '>' + escapeHtml(label) + '</option>';
        }).join('');
      }
    }

    syncSearchableSelect(classFilter);
    syncSearchableSelect(sessionFilter);
    syncSearchableSelect(studentSelect);
    syncSearchableSelect(gradeSessionSelect);
    syncSearchableSelect(assignmentSelect);

    const asg = findAssignment(ui.gradingAssignmentId) || cascadeAssignments[0] || filteredAssignments[0];
    const st = findStudent(ui.gradingStudentId) || filteredStudents[0];
    const targetBadge = document.getElementById('grading-target-badge');
    const studentMediaBox = document.getElementById('grading-student-media-box');
    const scoreInput = document.getElementById('teacher-score-input');
    const commentInput = document.getElementById('teacher-comment-input');
    const voicePreview = document.getElementById('teacher-voice-preview');
    const sessionHint = document.getElementById('grade-assignment-session-hint');

    if (sessionHint) {
      if (asg) {
        const curSess = (asg.session_tag || 'Buổi 1').trim();
        const sessItems = filteredAssignments.filter(function (a) { return (a.session_tag || 'Buổi 1').trim() === curSess; });
        const submittedInSess = st
          ? sessItems.filter(function (a) {
              const sub = findSubmission(a.assignment_id, st.student_id);
              return sub && (sub.status === 'submitted' || sub.status === 'graded' || sub.status === 'resubmit_required');
            }).length
          : 0;
        sessionHint.textContent = curSess + ' (' + sessItems.length + ' bài) • Hạn nộp: ' + asg.due_date +
          (st ? (' • HS đã nộp ' + submittedInSess + '/' + sessItems.length) : '');
      } else {
        sessionHint.textContent = '';
      }
    }

    if (!asg || !st) {
      if (targetBadge) targetBadge.textContent = 'Chưa có dữ liệu cho lựa chọn này';
      if (studentMediaBox) {
        studentMediaBox.innerHTML =
          '<div class="assignment-brief-box">' +
            '<div class="grade-empty-alert">' +
              ICONS.alert +
              '<span>Lớp này chưa có học sinh hoặc BVN nào. Hãy chọn lớp khác hoặc tạo tài khoản/BVN mới.</span>' +
            '</div>' +
          '</div>';
      }
      if (scoreInput) scoreInput.value = '';
      if (commentInput) commentInput.value = '';
      if (voicePreview) voicePreview.innerHTML = '';
      return;
    }

    ui.gradingAssignmentId = asg.assignment_id;
    ui.gradingStudentId = st.student_id;

    const attempts = getSubmissionAttempts(asg.assignment_id, st.student_id);
    const latestSub = attempts.length ? attempts[attempts.length - 1] : null;
    const sub = findSubmissionById(asg.assignment_id, st.student_id, ui.gradingSubmissionId);
    ui.gradingSubmissionId = sub ? sub.submission_id : null;

    const activeIdx = sub ? attempts.findIndex(function (a) { return a.submission_id === sub.submission_id; }) : -1;
    const activeAttemptNum = sub ? Math.max(1, Number(sub.attempt_number || (activeIdx >= 0 ? activeIdx + 1 : 1)) || 1) : 1;

    if (targetBadge) {
      targetBadge.textContent =
        st.full_name +
        ' (' + (st.class_name || 'Lớp') + ') • ' +
        asg.lesson_tag +
        (attempts.length > 1 ? (' • Lần ' + activeAttemptNum + '/' + attempts.length) : '');
    }

    if (studentMediaBox) {
      let attemptTabsHtml = '';
      if (attempts.length > 1 && latestSub && sub) {
        const descAttempts = attempts.slice().reverse();
        attemptTabsHtml =
          '<div class="attempt-tabs-row" role="tablist" aria-label="Các lần nộp BVN của học sinh">' +
            '<span class="attempt-tabs-label">Các lần nộp:</span>' +
            descAttempts.map(function (att) {
              const idx = attempts.indexOf(att);
              const attNo = Math.max(1, Number(att.attempt_number || (idx + 1)) || (idx + 1));
              const isLatest = att.submission_id === latestSub.submission_id;
              const isActive = att.submission_id === sub.submission_id;
              const metaText = att.status === 'resubmit_required'
                ? (att.score !== '' && att.score !== undefined && att.score !== null ? (att.score + 'đ · Nộp lại') : 'Cần nộp lại')
                : (att.status === 'graded'
                  ? (att.score !== '' && att.score !== undefined && att.score !== null ? (att.score + 'đ') : 'Đã chữa')
                  : 'Chờ chữa');
              const metaCls = att.status === 'resubmit_required'
                ? 'is-resubmit'
                : (att.status === 'graded' ? 'is-graded' : 'is-pending');
              return (
                '<button type="button" role="tab" aria-selected="' + (isActive ? 'true' : 'false') + '" ' +
                'class="attempt-tab-pill' + (isActive ? ' is-active' : '') + '" ' +
                'data-grade-attempt-id="' + escapeHtml(att.submission_id) + '">' +
                  '<span>Lần ' + attNo + (isLatest ? ' (Mới nhất)' : '') + '</span>' +
                  '<span class="attempt-tab-meta ' + metaCls + '">' + escapeHtml(metaText) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>';
      }

      if (sub && (sub.status === 'submitted' || sub.status === 'graded' || sub.status === 'resubmit_required') && sub.media_url) {
        const isImage = typeof window.StudySnapAudio.isImageSubmission === 'function'
          ? window.StudySnapAudio.isImageSubmission(sub.media_url, sub.media_type)
          : sub.media_type === 'image';
        const isVideo = !isImage && (typeof window.StudySnapAudio.isVideoSubmission === 'function'
          ? window.StudySnapAudio.isVideoSubmission(sub.media_url, sub.media_type)
          : sub.media_type === 'video');
        const typeText = isImage
          ? ('Ảnh BVN Lần ' + activeAttemptNum)
          : (isVideo
            ? ('Video BVN Lần ' + activeAttemptNum)
            : ('Ghi âm BVN Lần ' + activeAttemptNum));
        const mediaPlayerHtml = isImage && typeof window.StudySnapAudio.renderImageViewer === 'function'
          ? window.StudySnapAudio.renderImageViewer({
              url: sub.media_url,
              label: st.full_name + ' — ' + typeText
            })
          : (isVideo && typeof window.StudySnapAudio.renderVideoPlayer === 'function'
            ? window.StudySnapAudio.renderVideoPlayer({
                id: 'grading-student-' + sub.submission_id,
                url: sub.media_url,
                duration: sub.media_duration || '01:15',
                label: st.full_name + ' — ' + typeText
              })
            : window.StudySnapAudio.renderVoicePlayer({
                id: 'grading-student-' + sub.submission_id,
                url: sub.media_url,
                duration: sub.media_duration || '01:15',
                label: st.full_name + ' — ' + typeText,
                fallbackText: '老师好！我是越南留学生，我每天都很努力学习汉语。',
                lang: 'zh-CN',
                variant: 'student'
              }));
        const resubmitPillHtml = sub.status === 'resubmit_required'
          ? '<span class="status-badge status-resubmit">' + ICONS.refresh + '<span>Đã yêu cầu nộp lại</span></span>'
          : '';
        const attemptHeadingHtml = attempts.length > 1 || sub.submitted_at || resubmitPillHtml
          ? '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;font-size:0.8125rem;font-weight:700;color:var(--ink-soft);">' +
              '<span>' + escapeHtml((attempts.length > 1 ? 'Lần ' + activeAttemptNum + (sub === latestSub ? ' (Mới nhất)' : '') + ' • ' : '') + 'Nộp lúc: ' + (sub.submitted_at || 'Vừa nộp')) + '</span>' +
              resubmitPillHtml +
            '</div>'
          : '';
        studentMediaBox.innerHTML =
          attemptTabsHtml +
          '<div class="assignment-brief-box">' +
            attemptHeadingHtml +
            '<p class="assignment-brief-desc" style="margin-bottom:6px;">Lời nhắn của học sinh: "' + escapeHtml(sub.student_note || 'Em nộp BVN ạ.') + '"</p>' +
            mediaPlayerHtml +
          '</div>';
        if (isImage && typeof window.StudySnapAudio.hydrateImageViewers === 'function') {
          window.StudySnapAudio.hydrateImageViewers(studentMediaBox);
        } else if (isVideo && typeof window.StudySnapAudio.hydrateVideoPlayers === 'function') {
          window.StudySnapAudio.hydrateVideoPlayers(studentMediaBox);
        }
      } else {
        studentMediaBox.innerHTML =
          attemptTabsHtml +
          '<div class="assignment-brief-box">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
              '<span class="status-badge status-missing">' + ICONS.alert + '<span>Học sinh chưa nộp file BVN (ghi âm/video/ảnh)</span></span>' +
              '<span style="font-size:0.875rem;color:var(--color-muted-foreground);">Giáo viên vẫn có thể gửi nhận xét hoặc nhắc nhở bằng Voice/Text</span>' +
            '</div>' +
          '</div>';
      }

      studentMediaBox.querySelectorAll('[data-grade-attempt-id]').forEach(function (tabBtn) {
        tabBtn.addEventListener('click', function () {
          const pickedId = tabBtn.getAttribute('data-grade-attempt-id');
          if (!pickedId || pickedId === ui.gradingSubmissionId) return;
          ui.gradingSubmissionId = pickedId;
          resetGradingDraftInputs(true);
          renderGradingPanel();
        });
      });
    }

    const loadedKey = asg.assignment_id + ':' + st.student_id + ':' + (sub ? sub.submission_id : 'none');
    const hasExistingRealVoice = Boolean(sub && isRealTeacherVoiceUrl(sub.teacher_voice_url));

    if (scoreInput && document.activeElement !== scoreInput) {
      const sameScoreSub = scoreInput.dataset && scoreInput.dataset.loadedSubKey === loadedKey;
      if (!sameScoreSub || scoreInput.dataset.userEdited !== '1') {
        scoreInput.value = sub && sub.score !== undefined && sub.score !== '' ? sub.score : '';
        if (scoreInput.dataset) {
          scoreInput.dataset.loadedSubKey = loadedKey;
          scoreInput.dataset.userEdited = '0';
        }
      }
    }
    if (commentInput && document.activeElement !== commentInput) {
      const sameCommentSub = commentInput.dataset && commentInput.dataset.loadedSubKey === loadedKey;
      if (!sameCommentSub || commentInput.dataset.userEdited !== '1') {
        commentInput.value = sub && sub.teacher_comment ? sub.teacher_comment : '';
        if (commentInput.dataset) {
          commentInput.dataset.loadedSubKey = loadedKey;
          commentInput.dataset.userEdited = '0';
        }
      }
    }

    if (voicePreview) {
      const discardedUndoHtml = (!ui.teacherDraftVoice && ui.lastDiscardedVoiceId)
        ? ('<div class="teacher-voice-undo-bar">' +
            '<span>Đã lưu bản thu vừa hủy vào Lịch sử Voice.</span>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-secondary btn-xs" id="btn-undo-discard-teacher-voice">Khôi phục vừa hủy</button>' +
              '<button type="button" class="btn btn-outline btn-xs" id="btn-open-voice-history-inline">Xem Lịch sử</button>' +
            '</div>' +
          '</div>')
        : '';

      if (ui.teacherDraftVoice) {
        voicePreview.innerHTML =
          '<div class="voice-feedback-box">' +
            window.StudySnapAudio.renderVoicePlayer({
              id: 'teacher-draft-voice-' + st.student_id + '-' + asg.assignment_id,
              url: ui.teacherDraftVoice.dataUrl,
              duration: ui.teacherDraftVoice.duration || '00:30',
              label: 'Bản thu Voice Feedback mới (Chưa lưu)',
              fallbackText: '',
              lang: 'vi-VN',
              variant: 'teacher',
              requireRealAudio: true
            }) +
            '<div style="display:flex;justify-content:flex-end;margin-top:8px;">' +
              '<button type="button" class="btn btn-outline btn-sm" id="btn-discard-teacher-draft-voice">Hủy bản thu mới này</button>' +
            '</div>' +
          '</div>';
      } else if (hasExistingRealVoice) {
        voicePreview.innerHTML =
          '<div class="voice-feedback-box">' +
            window.StudySnapAudio.renderVoicePlayer({
              id: 'grading-teacher-voice-' + sub.submission_id,
              url: sub.teacher_voice_url,
              duration: sub.teacher_voice_duration || '00:35',
              label: 'Voice Feedback của Giáo viên đã lưu',
              fallbackText: '',
              lang: 'vi-VN',
              variant: 'teacher',
              requireRealAudio: true
            }) +
          '</div>' + discardedUndoHtml;
      } else {
        voicePreview.innerHTML =
          '<p style="margin:6px 0 0;font-size:0.8125rem;color:var(--color-muted-foreground);">' +
            'Chưa có bản thu Voice Feedback — bấm <strong>Thu âm phản hồi Voice</strong> ở trên để giáo viên tự ghi âm nếu muốn gửi kèm giọng nói.' +
          '</p>' + discardedUndoHtml;
      }
    }
    if (typeof renderTeacherVoiceHistoryPanel === 'function') {
      renderTeacherVoiceHistoryPanel();
    }
  }

  function compareVietnamesePersonNames(fullA, fullB) {
    const cleanA = String(fullA || '').trim();
    const cleanB = String(fullB || '').trim();
    const partsA = cleanA ? cleanA.split(/\s+/) : [''];
    const partsB = cleanB ? cleanB.split(/\s+/) : [''];
    const givenA = partsA[partsA.length - 1] || '';
    const givenB = partsB[partsB.length - 1] || '';
    const givenDiff = givenA.localeCompare(givenB, 'vi', { sensitivity: 'base' });
    if (givenDiff !== 0) return givenDiff;
    return cleanA.localeCompare(cleanB, 'vi', { sensitivity: 'base' });
  }

  function compareNullableNumeric(aVal, bVal, isAsc) {
    const hasA = typeof aVal === 'number' && Number.isFinite(aVal);
    const hasB = typeof bVal === 'number' && Number.isFinite(bVal);
    if (!hasA && !hasB) return 0;
    if (!hasA) return 1;
    if (!hasB) return -1;
    return isAsc ? (aVal - bVal) : (bVal - aVal);
  }

  function getNextMatrixSortKey(curSortKey, colKey) {
    const cur = String(curSortKey || 'default');
    if (colKey === 'name') {
      return cur === 'name_asc' ? 'name_desc' : 'name_asc';
    }
    if (colKey === 'progress') {
      return cur === 'progress_desc' ? 'progress_asc' : 'progress_desc';
    }
    if (cur === colKey + ':desc') return colKey + ':asc';
    if (cur === colKey + ':asc') return 'default';
    return colKey + ':desc';
  }

  function buildSortHeaderButtonHtml(label, colKey, activeSortKey, attrName, pillStyle) {
    const cur = String(activeSortKey || 'default');
    let dir = 'none';
    if (colKey === 'name' && (cur === 'name_asc' || cur === 'name_desc')) {
      dir = cur === 'name_asc' ? 'asc' : 'desc';
    } else if (colKey === 'progress' && (cur === 'progress_desc' || cur === 'progress_asc')) {
      dir = cur === 'progress_asc' ? 'asc' : 'desc';
    } else if (cur === colKey + ':asc') {
      dir = 'asc';
    } else if (cur === colKey + ':desc') {
      dir = 'desc';
    }
    const iconHtml = dir === 'asc' ? ICONS.sortAsc : (dir === 'desc' ? ICONS.sortDesc : ICONS.sortNone);
    const cls = (pillStyle ? 'matrix-sort-pill-btn' : 'matrix-sort-btn') + (dir !== 'none' ? ' is-sorted' : '');
    return (
      '<button type="button" class="' + cls + '" ' + attrName + '="' + escapeHtml(colKey) + '" title="Bấm để sắp xếp">' +
        '<span>' + escapeHtml(label) + '</span>' +
        iconHtml +
      '</button>'
    );
  }

  function sortMatrixEntries(entries, sortKey, accessors) {
    const list = (entries || []).slice();
    const key = String(sortKey || 'default');
    if (key === 'default' || list.length <= 1) return list;

    list.sort(function (a, b) {
      let diff = 0;
      if (key === 'name_asc' || key === 'name_desc') {
        diff = compareVietnamesePersonNames(accessors.getName(a), accessors.getName(b));
        return key === 'name_desc' ? -diff : diff;
      }
      if (key === 'avg_desc' || key === 'avg_asc') {
        diff = compareNullableNumeric(accessors.getAvg(a), accessors.getAvg(b), key === 'avg_asc');
      } else if (key === 'progress_desc' || key === 'progress_asc') {
        const expA = Number(accessors.getExpected(a) || 0) || 0;
        const expB = Number(accessors.getExpected(b) || 0) || 0;
        const pctA = expA > 0 ? (Number(accessors.getDone(a) || 0) / expA) : null;
        const pctB = expB > 0 ? (Number(accessors.getDone(b) || 0) / expB) : null;
        diff = compareNullableNumeric(pctA, pctB, key === 'progress_asc');
        if (diff === 0) {
          diff = compareNullableNumeric(accessors.getDone(a), accessors.getDone(b), key === 'progress_asc');
        }
      } else if (key === 'missing_desc') {
        const misA = Number(accessors.getMissing(a) || 0) || 0;
        const misB = Number(accessors.getMissing(b) || 0) || 0;
        diff = misB - misA;
      } else if (key.indexOf('ex:') === 0 || key.indexOf('asg:') === 0) {
        const lastColon = key.lastIndexOf(':');
        const dir = lastColon > 0 ? key.slice(lastColon + 1) : 'desc';
        const targetId = lastColon > 0 ? key.slice(key.indexOf(':') + 1, lastColon) : '';
        const valA = accessors.getItemScore ? accessors.getItemScore(a, targetId) : null;
        const valB = accessors.getItemScore ? accessors.getItemScore(b, targetId) : null;
        diff = compareNullableNumeric(valA, valB, dir === 'asc');
      }
      if (diff !== 0) return diff;
      return compareVietnamesePersonNames(accessors.getName(a), accessors.getName(b));
    });
    return list;
  }

  function getMatrixSessionInfo() {
    const allClassAsgs = getFilteredAssignments(true);
    const sessions = [];
    allClassAsgs.forEach(function (asg) {
      const s = (asg.session_tag || 'Buổi 1').trim();
      if (s && sessions.indexOf(s) === -1) sessions.push(s);
    });
    sessions.sort(compareSessionTagsAsc);
    const newestFirst = sessions.slice().reverse();

    let activeSession = 'all';
    if (ui.gradingSessionFilter !== 'all') {
      activeSession = ui.gradingSessionFilter;
    } else if (ui.matrixSessionFilter && ui.matrixSessionFilter !== 'all' && sessions.indexOf(ui.matrixSessionFilter) >= 0) {
      activeSession = ui.matrixSessionFilter;
    }
    return {
      allClassAsgs: allClassAsgs,
      sessions: sessions,
      newestFirst: newestFirst,
      activeSession: activeSession
    };
  }

  function getMatrixAssignments() {
    const info = getMatrixSessionInfo();
    const base = getFilteredAssignments();
    if (info.activeSession === 'all') return base;
    return base.filter(function (asg) {
      return (asg.session_tag || 'Buổi 1').trim() === info.activeSession;
    });
  }

  function renderProgressMatrix() {
    const thead = document.getElementById('matrix-thead');
    const tbody = document.getElementById('matrix-tbody');
    if (!thead || !tbody) return;

    const sessionInfo = getMatrixSessionInfo();
    const filteredAssignments = getMatrixAssignments();
    const studentsInClass = getFilteredStudents();

    const matrixSessionSel = document.getElementById('bvn-matrix-session-filter');
    if (matrixSessionSel) {
      if (ui.gradingSessionFilter !== 'all') {
        matrixSessionSel.innerHTML =
          '<option value="' + escapeHtml(sessionInfo.activeSession) + '" selected>' +
          escapeHtml(sessionInfo.activeSession + ' (' + filteredAssignments.length + ' BVN)') + '</option>';
        matrixSessionSel.value = sessionInfo.activeSession;
      } else {
        const opts = ['<option value="all">Tất cả các buổi (' + sessionInfo.allClassAsgs.length + ' BVN)</option>'];
        sessionInfo.newestFirst.forEach(function (sName) {
          const cnt = sessionInfo.allClassAsgs.filter(function (a) {
            return (a.session_tag || 'Buổi 1').trim() === sName;
          }).length;
          const sel = sName === sessionInfo.activeSession ? ' selected' : '';
          opts.push('<option value="' + escapeHtml(sName) + '"' + sel + '>' + escapeHtml(sName + ' (' + cnt + ' BVN)') + '</option>');
        });
        matrixSessionSel.innerHTML = opts.join('');
        matrixSessionSel.value = sessionInfo.activeSession;
      }
      syncSearchableSelect(matrixSessionSel);
    }

    const matrixSummaryBadge = document.getElementById('matrix-summary-badge');
    if (matrixSummaryBadge) {
      matrixSummaryBadge.textContent = sessionInfo.activeSession === 'all'
        ? ('Hiển thị đầy đủ ' + filteredAssignments.length + ' BVN')
        : ('Đang lọc: ' + sessionInfo.activeSession + ' (' + filteredAssignments.length + ' BVN)');
    }

    const sortSelEl = document.getElementById('bvn-matrix-sort');
    if (sortSelEl) {
      sortSelEl.value = ui.matrixSort || 'default';
    }

    thead.innerHTML =
      '<tr>' +
        '<th>' + buildSortHeaderButtonHtml('Học sinh', 'name', ui.matrixSort, 'data-bvn-sort-col', false) + '</th>' +
        filteredAssignments.map(function (asg) {
          const clsRaw = String(asg.class_name || '').trim();
          const isUnassigned = !clsRaw || clsRaw.toLowerCase() === 'unassigned';
          const classBadge = isUnassigned
            ? '<span class="status-badge status-unassigned" style="margin-left:6px;padding:1px 7px;font-size:0.75rem;">Chưa giao (Đã hủy)</span>'
            : (clsRaw && clsRaw !== 'all'
              ? '<span style="font-size:0.75rem;font-weight:600;color:var(--color-muted-foreground);"> · ' + escapeHtml(clsRaw) + '</span>'
              : '');
          return '<th>' +
            '<div style="font-size:0.75rem;font-weight:700;color:var(--color-primary);">' + escapeHtml(asg.session_tag || 'Buổi 1') + classBadge + '</div>' +
            '<div>' + escapeHtml(asg.lesson_tag) + ': ' + escapeHtml(asg.title.replace(/^Bài \d+:\s*/i, '')) + '</div>' +
            '<div class="tabular-nums" style="font-size:0.8125rem;font-weight:500;color:var(--color-muted-foreground);margin-top:2px;">Hạn nộp: ' + escapeHtml(asg.due_date) + '</div>' +
            '<div>' + buildSortHeaderButtonHtml('Xếp điểm', 'asg:' + asg.assignment_id, ui.matrixSort, 'data-bvn-sort-col', true) + '</div>' +
          '</th>';
        }).join('') +
        '<th>' + buildSortHeaderButtonHtml('Tổng kết tiến độ', 'progress', ui.matrixSort, 'data-bvn-sort-col', false) + '</th>' +
      '</tr>';

    if (studentsInClass.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="' + (filteredAssignments.length + 2) + '" style="text-align:center;padding:28px;color:var(--color-muted-foreground);">' +
          'Không có học sinh nào trong lựa chọn này. Hãy chọn lớp khác hoặc bấm <strong>"Tạo tài khoản học sinh mới"</strong>.' +
        '</td></tr>';
      return;
    }

    const filteredStudents = studentsInClass.filter(function (st) {
      if (ui.matrixFilter === 'all') return true;
      const statuses = filteredAssignments.map(function (asg) {
        const sub = findSubmission(asg.assignment_id, st.student_id);
        return sub ? sub.status : 'missing';
      });
      if (ui.matrixFilter === 'missing') return statuses.indexOf('missing') >= 0;
      if (ui.matrixFilter === 'submitted') return statuses.indexOf('submitted') >= 0;
      if (ui.matrixFilter === 'resubmit_required') return statuses.indexOf('resubmit_required') >= 0;
      if (ui.matrixFilter === 'graded') return statuses.indexOf('graded') >= 0;
      return true;
    });

    const bvnEntries = filteredStudents.map(function (st) {
      let done = 0;
      let missing = 0;
      let scoreSum = 0;
      let scoreCount = 0;
      const itemScores = {};
      filteredAssignments.forEach(function (asg) {
        const sub = findSubmission(asg.assignment_id, st.student_id);
        if (sub && (sub.status === 'submitted' || sub.status === 'graded' || sub.status === 'resubmit_required')) {
          done++;
          const numScore = sub.score !== '' && sub.score !== null && !isNaN(Number(sub.score)) ? Number(sub.score) : null;
          if (numScore !== null) {
            scoreSum += numScore;
            scoreCount++;
            itemScores[asg.assignment_id] = numScore;
          } else {
            itemScores[asg.assignment_id] = 0;
          }
        } else {
          missing++;
          itemScores[asg.assignment_id] = null;
        }
      });
      return {
        student: st,
        done: done,
        expected: filteredAssignments.length,
        missing: missing,
        avg: scoreCount > 0 ? (scoreSum / scoreCount) : null,
        itemScores: itemScores
      };
    });

    const sortedBvnEntries = sortMatrixEntries(bvnEntries, ui.matrixSort, {
      getName: function (e) { return e.student && e.student.full_name; },
      getAvg: function (e) { return e.avg; },
      getDone: function (e) { return e.done; },
      getExpected: function (e) { return e.expected; },
      getMissing: function (e) { return e.missing; },
      getItemScore: function (e, id) { return e.itemScores ? e.itemScores[id] : null; }
    });

    tbody.innerHTML = sortedBvnEntries.map(function (entry) {
      const st = entry.student;
      let completedCount = 0;

      const assignmentCells = filteredAssignments.map(function (asg) {
        const attempts = getSubmissionAttempts(asg.assignment_id, st.student_id);
        const sub = attempts.length ? attempts[attempts.length - 1] : null;
        const attNum = sub ? Math.max(attempts.length, Number(sub.attempt_number || 1) || 1) : 0;
        const prevGraded = attempts.length > 1
          ? attempts.slice(0, -1).reverse().find(function (a) {
              return a.status === 'graded' || a.status === 'resubmit_required' || (a.score !== '' && a.score !== undefined && a.score !== null);
            })
          : null;
        const status = sub ? sub.status : 'missing';
        if (status === 'submitted' || status === 'graded' || status === 'resubmit_required') {
          completedCount++;
        }

        let badgeHtml = '';
        if (status === 'resubmit_required') {
          badgeHtml = '<span class="status-badge status-resubmit">' + ICONS.refresh +
            '<span>Cần nộp lại' + (sub.score ? ' • ' + escapeHtml(sub.score) + 'đ' : '') + '</span></span>' +
            (attNum > 1 ? ' <span class="attempt-count-pill">Lần ' + attNum + '</span>' : '');
        } else if (status === 'graded') {
          badgeHtml = '<span class="status-badge status-graded">' + ICONS.check +
            '<span>Đã chữa' + (sub.score ? ' • ' + escapeHtml(sub.score) + 'đ' : '') + '</span></span>' +
            (attNum > 1 ? ' <span class="attempt-count-pill">Lần ' + attNum + '</span>' : '');
        } else if (status === 'submitted') {
          const prevIdx = prevGraded ? attempts.indexOf(prevGraded) : -1;
          const prevNo = prevGraded ? Math.max(1, Number(prevGraded.attempt_number || (prevIdx + 1)) || (prevIdx + 1)) : 0;
          const prevReasonLabel = prevGraded
            ? (prevGraded.score !== '' && prevGraded.score !== undefined && prevGraded.score !== null
                ? (escapeHtml(prevGraded.score) + 'đ' + (prevGraded.status === 'resubmit_required' ? ' (nộp lại)' : ''))
                : (prevGraded.status === 'resubmit_required' ? 'Yêu cầu nộp lại' : 'Đã chữa'))
            : '';
          const prevHintHtml = prevGraded
            ? '<p class="attempt-prev-hint">Lần ' + prevNo + ' trước đó: ' + prevReasonLabel + '</p>'
            : '';
          badgeHtml = '<span class="status-badge status-submitted">' + ICONS.clock +
            '<span>' + (attNum > 1 ? ('Lần ' + attNum + ' • Chờ chữa') : 'Đã nộp • Chờ chữa') + '</span></span>' +
            prevHintHtml;
        } else {
          badgeHtml = '<span class="status-badge status-missing">' + ICONS.alert +
            '<span>Chưa nộp BVN</span></span>';
        }

        const hasRealTeacherVoice = Boolean(sub && isRealTeacherVoiceUrl(sub.teacher_voice_url));
        const teacherCommentHtml = (sub && sub.teacher_comment)
          ? '<p class="matrix-teacher-note"><strong>Ý kiến GV:</strong> ' + escapeHtml(sub.teacher_comment) + '</p>'
          : (hasRealTeacherVoice
            ? '<p class="matrix-teacher-note">Giáo viên đã gửi phản hồi bằng Voice.</p>'
            : '<p class="matrix-teacher-note" style="color:var(--color-muted-foreground);">Chưa có nhận xét của giáo viên.</p>');

        const voicePlayersHtml = [];
        if (sub && sub.media_url) {
          const isImage = typeof window.StudySnapAudio.isImageSubmission === 'function'
            ? window.StudySnapAudio.isImageSubmission(sub.media_url, sub.media_type)
            : sub.media_type === 'image';
          const isVideo = !isImage && (typeof window.StudySnapAudio.isVideoSubmission === 'function'
            ? window.StudySnapAudio.isVideoSubmission(sub.media_url, sub.media_type)
            : sub.media_type === 'video');
          if (isImage && typeof window.StudySnapAudio.renderImageViewer === 'function') {
            voicePlayersHtml.push(
              window.StudySnapAudio.renderImageViewer({
                url: sub.media_url,
                label: st.full_name + ' — ' + (asg ? asg.title : 'Ảnh BVN'),
                compact: true,
                gradeKey: asg.assignment_id + ':' + st.student_id
              })
            );
          } else if (isVideo && typeof window.StudySnapAudio.renderVideoPlayer === 'function') {
            voicePlayersHtml.push(
              window.StudySnapAudio.renderVideoPlayer({
                id: 'matrix-student-' + sub.submission_id,
                url: sub.media_url,
                duration: sub.media_duration || '01:10',
                label: st.full_name + ' — ' + (asg ? asg.title : 'Video BVN'),
                compact: true,
                gradeKey: asg.assignment_id + ':' + st.student_id
              })
            );
          } else {
            voicePlayersHtml.push(
              window.StudySnapAudio.renderVoicePlayer({
                id: 'matrix-student-' + sub.submission_id,
                url: sub.media_url,
                duration: sub.media_duration || '01:10',
                label: sub.media_type === 'video' ? 'Video HS' : 'Bài HS',
                fallbackText: '老师好！我是越南留学生，我每天都很努力学习汉语。',
                lang: 'zh-CN',
                compact: true,
                variant: 'student'
              })
            );
          }
        }
        if (hasRealTeacherVoice) {
          voicePlayersHtml.push(
            window.StudySnapAudio.renderVoicePlayer({
              id: 'matrix-teacher-' + sub.submission_id,
              url: sub.teacher_voice_url,
              duration: sub.teacher_voice_duration || '00:35',
              label: 'Voice GV',
              fallbackText: '',
              lang: 'vi-VN',
              compact: true,
              variant: 'teacher',
              requireRealAudio: true
            })
          );
        }

        const gradeActionBtn =
          '<button type="button" class="btn btn-outline btn-sm" data-select-grade="' + escapeHtml(asg.assignment_id) + ':' + escapeHtml(st.student_id) + '">' +
            ICONS.edit +
            '<span>' + ((status === 'graded' || status === 'resubmit_required') ? 'Sửa nhận xét' : 'Chữa BVN') + '</span>' +
          '</button>';

        return '<td>' +
          '<div class="matrix-cell-content">' +
            '<div>' + badgeHtml + '</div>' +
            teacherCommentHtml +
            voicePlayersHtml.join('') +
            '<div class="matrix-cell-actions">' + gradeActionBtn + '</div>' +
          '</div>' +
        '</td>';
      }).join('');

      const progressRatio = completedCount + '/' + filteredAssignments.length;
      const allDone = filteredAssignments.length > 0 && completedCount === filteredAssignments.length;

      return '<tr>' +
        '<td>' +
          '<div class="student-cell-info">' +
            '<span class="student-avatar">' + escapeHtml(st.avatar_initials) + '</span>' +
            '<div>' +
              '<div style="font-weight:700;color:var(--color-foreground);">' + escapeHtml(st.full_name) + '</div>' +
              '<div class="tabular-nums" style="font-size:0.8125rem;color:var(--color-muted-foreground);">' +
                escapeHtml(st.class_name || 'Lớp') + ' • TK: ' + escapeHtml(st.username || st.student_id.toLowerCase()) +
              '</div>' +
            '</div>' +
          '</div>' +
        '</td>' +
        assignmentCells +
        '<td>' +
          '<span class="status-badge ' + (allDone ? 'status-graded' : 'status-submitted') + ' tabular-nums">' +
            (allDone ? ICONS.check : ICONS.clock) +
            '<span>Hoàn thành ' + progressRatio + ' BVN</span>' +
          '</span>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  /**
   * TAB 2: QUẢN LÝ LỚP HỌC & TÀI KHOẢN HỌC SINH
   */
  function renderClassesManager() {
    const badge = document.getElementById('classes-count-badge');
    const grid = document.getElementById('classes-list-grid');
    if (!Array.isArray(state.classes)) {
      state.classes = [];
    }
    const validClasses = state.classes.filter(function (cls) {
      return isValidRealClassName(cls && cls.class_name);
    });

    if (badge) {
      badge.textContent = validClasses.length + ' lớp học';
    }

    if (!grid) return;

    if (validClasses.length === 0) {
      grid.innerHTML =
        '<div style="grid-column: 1 / -1; padding: 18px; text-align: center; color: var(--color-muted-foreground); background: var(--color-surface); border: 1px dashed var(--color-border-soft); border-radius: var(--radius-lg);">' +
          'Chưa có lớp học nào. Hãy nhập tên lớp học ở trên để tạo lớp đầu tiên!' +
        '</div>';
      return;
    }

    grid.innerHTML = validClasses.map(function (cls) {
      const studentCount = (state.students || []).filter(function (s) {
        return (s.class_name || '').trim().toLowerCase() === cls.class_name.trim().toLowerCase();
      }).length;
      const asgCount = (state.assignments || []).filter(function (a) {
        return (a.class_name || '').trim().toLowerCase() === cls.class_name.trim().toLowerCase();
      }).length;

      return (
        '<div class="class-manage-card">' +
          '<div>' +
            '<div style="font-weight: 800; font-size: 0.9375rem; color: var(--color-primary-deep); display: flex; align-items: center; gap: 6px;">' +
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path><path d="M6 6h10"></path><path d="M6 10h10"></path></svg>' +
              '<span>' + escapeHtml(cls.class_name) + '</span>' +
            '</div>' +
            '<div style="font-size: 0.8125rem; color: var(--color-muted-foreground); margin-top: 4px;">' +
              '<strong style="color: var(--color-primary);">' + studentCount + '</strong> học sinh • <strong style="color: var(--color-accent);">' + asgCount + '</strong> bài tập' +
            '</div>' +
          '</div>' +
          '<div style="display: flex; align-items: center; gap: 6px;">' +
            '<button type="button" class="btn btn-outline btn-sm" data-filter-class-students="' + escapeHtml(cls.class_name) + '" title="Lọc danh sách học sinh theo lớp này">' +
              '<span>Xem HS</span>' +
            '</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-delete-class-name="' + escapeHtml(cls.class_name) + '" style="color: var(--color-destructive); border-color: var(--color-destructive); padding: 4px 8px;" title="Xóa lớp này">' +
              '<span>✕</span>' +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function renderStudentAccountsTab() {
    renderClassesManager();

    const availableClasses = getAvailableClasses();

    // 1. Điền danh sách lớp vào dropdown chọn lớp khi tạo học sinh
    const newStudentClassSelect = document.getElementById('new-student-class');
    if (newStudentClassSelect) {
      if (availableClasses.length > 0) {
        newStudentClassSelect.innerHTML = availableClasses.map(function (c) {
          return '<option value="' + escapeHtml(c) + '">' + escapeHtml(c) + '</option>';
        }).join('');
      } else {
        newStudentClassSelect.innerHTML = '<option value="">-- Chưa có lớp học (Hãy tạo ở trên) --</option>';
      }
    }

    // 2. Điền bộ lọc lớp học cho danh sách học sinh
    const classFilterSelect = document.getElementById('student-accounts-class-filter');
    if (classFilterSelect) {
      const opts = ['<option value="all">Tất cả lớp học (' + state.students.length + ' HS)</option>'];
      availableClasses.forEach(function (c) {
        const count = state.students.filter(function (s) { return (s.class_name || '').trim().toLowerCase() === c.toLowerCase(); }).length;
        const sel = (c === ui.studentAccountsClassFilter) ? ' selected' : '';
        opts.push('<option value="' + escapeHtml(c) + '"' + sel + '>' + escapeHtml(c) + ' (' + count + ' HS)</option>');
      });
      classFilterSelect.innerHTML = opts.join('');
      classFilterSelect.value = ui.studentAccountsClassFilter || 'all';
    }

    // 3. Tự động điền Tên đăng nhập & Mật khẩu tiếp theo
    const usernameInput = document.getElementById('new-student-username');
    if (usernameInput && (!usernameInput.value || /^hs\d+$/i.test(usernameInput.value.trim()))) {
      usernameInput.value = generateNextUsername();
    }
    const passwordInput = document.getElementById('new-student-password');
    if (passwordInput && (!passwordInput.value || passwordInput.value === '123456')) {
      passwordInput.value = generateRandomPassword();
    }

    // 4. Lọc học sinh theo ui.studentAccountsClassFilter
    const filteredStudents = state.students.filter(function (st) {
      if (!ui.studentAccountsClassFilter || ui.studentAccountsClassFilter === 'all') return true;
      return (st.class_name || '').trim().toLowerCase() === ui.studentAccountsClassFilter.toLowerCase();
    });

    const countBadge = document.getElementById('student-accounts-count-badge');
    if (countBadge) {
      countBadge.textContent = filteredStudents.length + ' học sinh';
    }

    const listEl = document.getElementById('student-accounts-list');
    if (!listEl) return;

    if (filteredStudents.length === 0) {
      listEl.innerHTML =
        '<div class="quick-account-row" style="color:var(--color-muted-foreground);">' +
          'Chưa có học sinh nào trong lựa chọn này. Hãy chọn lớp khác hoặc nhập Họ tên để thêm học sinh mới.' +
        '</div>';
      return;
    }

    listEl.innerHTML = filteredStudents.map(function (st) {
      const uname = st.username || st.student_id.toLowerCase();
      const issuedPwd = sessionIssuedPasswords.get(st.student_id) || '';
      const isPwdVisible = Boolean(issuedPwd) && visibleStudentPasswordIds.has(st.student_id);
      const isLegacyUnviewable = !issuedPwd && st.has_viewable_password === false;
      const pwdHtml = isPwdVisible
        ? 'Mật khẩu: <span class="student-pwd-chip is-revealed" title="Mật khẩu hiện tại của học sinh">' + escapeHtml(issuedPwd) + '</span>'
        : isLegacyUnviewable
          ? 'Mật khẩu: <span class="student-pwd-chip is-legacy" title="Tài khoản tạo trước khi bật lưu xem mật khẩu — bấm Đổi mật khẩu để cấp mới, hoặc khi học sinh đăng nhập hệ thống sẽ tự lưu">Chưa lưu bản xem (bấm Đổi MK để cấp lại)</span>'
          : 'Mật khẩu: <span class="student-pwd-chip is-masked" title="Nhấn Xem MK để hiển thị mật khẩu hiện tại">••••••</span>';
      const toggleBtnHtml = isPwdVisible
        ? '<button type="button" class="btn btn-outline btn-sm btn-toggle-pwd" data-toggle-password="' + escapeHtml(st.student_id) + '" aria-pressed="true" title="Ẩn mật khẩu học sinh">' +
            ICONS.eyeOff +
            '<span>Ẩn MK</span>' +
          '</button>'
        : '<button type="button" class="btn btn-outline btn-sm btn-toggle-pwd" data-toggle-password="' + escapeHtml(st.student_id) + '" aria-pressed="false" title="' + (isLegacyUnviewable ? 'Kiểm tra hoặc cấp lại mật khẩu mới' : 'Xem mật khẩu hiện tại của học sinh') + '">' +
            ICONS.eye +
            '<span>Xem MK</span>' +
          '</button>';
      return '<div class="quick-account-row">' +
        '<div class="student-cell-info">' +
          '<span class="student-avatar">' + escapeHtml(st.avatar_initials) + '</span>' +
          '<div>' +
            '<div style="font-weight:700;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<span>' + escapeHtml(st.full_name) + ' (' + escapeHtml(st.student_id) + ')</span>' +
              '<span class="status-badge status-submitted" style="font-size:0.75rem;">' + escapeHtml(st.class_name || 'Chưa xếp lớp') + '</span>' +
            '</div>' +
            '<div class="tabular-nums student-account-meta-line">' +
              '<span>Tên đăng nhập: <strong>' + escapeHtml(uname) + '</strong></span>' +
              '<span aria-hidden="true">•</span>' +
              '<span>' + pwdHtml + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-outline btn-sm" data-change-student-class="' + escapeHtml(st.student_id) + '" title="Chuyển lớp cho học sinh này">' +
            '<span>Đổi lớp</span>' +
          '</button>' +
          toggleBtnHtml +
          '<button type="button" class="btn btn-outline btn-sm" data-copy-credentials="' + escapeHtml(st.student_id) + '|' + escapeHtml(st.full_name) + '|' + escapeHtml(uname) + '">' +
            '<span>Sao chép TK</span>' +
          '</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-reset-password="' + escapeHtml(st.student_id) + '">' +
            '<span>Đổi mật khẩu</span>' +
          '</button>' +
          '<button type="button" class="btn btn-danger-outline btn-sm" data-delete-student="' + escapeHtml(st.student_id) + '" title="Xóa tài khoản học sinh này" aria-label="Xóa học sinh ' + escapeHtml(st.full_name) + ' (' + escapeHtml(st.student_id) + ')">' +
            ICONS.trash +
            '<span>Xóa HS</span>' +
          '</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  /**
   * TAB 3: KHO TỪ VỰNG & ÔN TẬP
   */
  function getVocabSourceOptions() {
    const lessons = getLessons();
    const vocabList = Array.isArray(state.vocabulary) ? state.vocabulary : [];
    const options = [];
    const hskBanks = (typeof window !== 'undefined' && window.StudySnapHskBanks) ? window.StudySnapHskBanks : {};
    [
      { key: 'hsk-1', label: 'Từ vựng HSK 1 (3.0)', shortTag: 'HSK 1', title: 'Từ vựng HSK 1 (Giáo trình 3.0)' },
      { key: 'hsk-2', label: 'Từ vựng HSK 2 (3.0)', shortTag: 'HSK 2', title: 'Từ vựng HSK 2 (Giáo trình 3.0)' },
      { key: 'hsk-3', label: 'Từ vựng HSK 3 (3.0)', shortTag: 'HSK 3', title: 'Từ vựng HSK 3 (Giáo trình 3.0)' }
    ].forEach(function (spec) {
      const bankList = Array.isArray(hskBanks[spec.key]) ? hskBanks[spec.key] : [];
      if (bankList.length > 0) {
        options.push({
          key: spec.key,
          label: spec.label + ' (' + bankList.length + ' từ)',
          shortTag: spec.shortTag,
          title: spec.title,
          count: bankList.length
        });
      }
    });
    lessons.forEach(function (ls) {
      const cnt = vocabList.filter(function (v) { return String(v.lesson_id || '') === ls.lesson_id; }).length;
      options.push({
        key: ls.lesson_id,
        label: ls.title + ' (' + cnt + ' từ)',
        shortTag: ls.tag || extractShortLessonTag(ls.lesson_id, ls.title),
        title: ls.title,
        count: cnt
      });
    });
    return options;
  }

  function getVocabDeliveries(sourceKey) {
    const all = (state.assignments || []).filter(function (a) {
      if (!isVocabAssignment(a)) return false;
      if (!sourceKey) return true;
      return String(a.lesson_id || '').trim() === String(sourceKey).trim();
    });
    const active = all.filter(function (a) {
      const cls = String(a.class_name || '').trim().toLowerCase();
      return cls && cls !== 'unassigned';
    });
    return { all: all, active: active };
  }

  async function revokeVocabDelivery(asgId, triggerBtn) {
    const asg = (state.assignments || []).find(function (a) { return a.assignment_id === asgId; });
    if (!asg) return;
    const clsText = asg.class_name === 'all' ? 'Tất cả các lớp' : asg.class_name;
    await runWithLoading(triggerBtn, 'Đang hủy giao...', async function () {
      await window.StudySnapStore.unassignExercises(state, [asgId]);
    });
    renderAll();
    showToast('Đã hủy giao bài ôn từ cho ' + clsText + '.');
  }

  function updateExportVocabButtonHint(suiteState) {
    const btn = document.getElementById('btn-export-vocab-excel');
    if (!btn || !suiteState) return;
    const count = Array.isArray(suiteState.activeItems) ? suiteState.activeItems.length : null;
    const label = String(suiteState.sourceLabel || suiteState.sourceKey || 'Kho từ vựng').trim();
    const countSuffix = (count === null || /\(\s*\d+\s*từ\s*\)/i.test(label)) ? '' : (' (' + count + ' từ)');
    const hint = 'Xuất file Excel (.xlsx): ' + label + countSuffix;
    btn.title = hint;
    btn.setAttribute('aria-label', hint);
  }

  function renderVocabDeliveryBar() {
    const bar = document.getElementById('teacher-vocab-delivery-bar');
    if (!bar) return;
    const fallbackKey = getDefaultVocabLessonKey();
    const suiteState = (window.StudySnapVocabSuite && typeof window.StudySnapVocabSuite.getState === 'function')
      ? window.StudySnapVocabSuite.getState()
      : { sourceKey: fallbackKey, sourceLabel: fallbackKey };
    updateExportVocabButtonHint(suiteState);
    const sourceKey = suiteState.sourceKey || fallbackKey;
    const deliveries = getVocabDeliveries(sourceKey);
    const active = deliveries.active;

    bar.style.display = 'flex';
    if (active.length === 0) {
      bar.innerHTML =
        '<span class="status-badge status-unassigned">Chưa giao lớp nào</span>' +
        '<span style="font-size:0.8125rem;color:var(--color-muted-foreground);flex:1;min-width:min(180px, 100%);">' +
          'Bộ <strong>' + escapeHtml(suiteState.sourceLabel || sourceKey) + '</strong> hiện chưa giao làm nhiệm vụ cho lớp nào.' +
        '</span>' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-vocab-bar-assign" data-vocab-assign-key="' + escapeHtml(sourceKey) + '">Giao bài ôn từ này</button>';
      return;
    }

    bar.innerHTML =
      '<span style="font-size:0.8125rem;font-weight:700;color:var(--color-primary-deep);">Đang giao bộ này cho:</span>' +
      '<div class="delivery-chip-list">' +
        active.map(function (asg) {
          const clsLabel = asg.class_name === 'all' ? 'Tất cả các lớp' : (asg.class_name || 'Lớp học');
          return (
            '<span class="delivery-chip">' +
              '<strong>' + escapeHtml(clsLabel) + '</strong>' +
              (asg.due_date ? '<span class="delivery-chip-due tabular-nums">· Hạn ' + escapeHtml(asg.due_date) + '</span>' : '') +
              '<button type="button" class="delivery-chip-revoke" data-unassign-vocab-delivery="' + escapeHtml(asg.assignment_id) + '" title="Hủy giao cho ' + escapeHtml(clsLabel) + '" aria-label="Hủy giao ' + escapeHtml(clsLabel) + '">✕</button>' +
            '</span>'
          );
        }).join('') +
      '</div>' +
      '<button type="button" class="btn btn-outline btn-sm" id="btn-vocab-bar-assign" data-vocab-assign-key="' + escapeHtml(sourceKey) + '" style="margin-left:auto;">Giao thêm lớp</button>';
  }

  function renderAssignVocabActiveDeliveries(sourceKey) {
    const box = document.getElementById('assign-vocab-active-box');
    if (!box) return;
    if (!sourceKey) {
      box.style.display = 'none';
      box.innerHTML = '';
      return;
    }
    const active = getVocabDeliveries(sourceKey).active;
    if (active.length === 0) {
      box.style.display = 'none';
      box.innerHTML = '';
      return;
    }

    box.style.display = 'block';
    box.innerHTML =
      '<div style="font-size:0.8125rem;font-weight:700;color:var(--color-primary-deep);margin-bottom:6px;">Các lớp đang nhận bộ từ này:</div>' +
      '<div class="assign-active-list">' +
        active.map(function (asg) {
          const clsLabel = asg.class_name === 'all' ? 'Tất cả các lớp' : (asg.class_name || 'Lớp học');
          return (
            '<div class="assign-active-row">' +
              '<div>' +
                '<strong>' + escapeHtml(clsLabel) + '</strong>' +
                (asg.due_date ? ' <span class="tabular-nums" style="font-size:0.8125rem;opacity:0.9;">· Hạn: ' + escapeHtml(asg.due_date) + '</span>' : '') +
              '</div>' +
              '<button type="button" class="btn btn-danger-outline btn-sm" data-modal-unassign-vocab="' + escapeHtml(asg.assignment_id) + '">Hủy giao</button>' +
            '</div>'
          );
        }).join('') +
      '</div>';

    box.querySelectorAll('[data-modal-unassign-vocab]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        const asgId = btn.getAttribute('data-modal-unassign-vocab');
        await revokeVocabDelivery(asgId, btn);
        renderAssignVocabActiveDeliveries(sourceKey);
      });
    });
  }

  function openAssignVocabModal(defaultSourceKey) {
    const modal = document.getElementById('modal-assign-vocab');
    const lessonSel = document.getElementById('assign-vocab-lesson');
    const titleInp = document.getElementById('assign-vocab-title');
    const classSel = document.getElementById('assign-vocab-class');
    const dueInp = document.getElementById('assign-vocab-due');
    const noteInp = document.getElementById('assign-vocab-note');
    if (!modal || !lessonSel) return;

    const opts = getVocabSourceOptions();
    const targetKey = defaultSourceKey || (window.StudySnapVocabSuite && window.StudySnapVocabSuite.getState().sourceKey) || getDefaultVocabLessonKey();
    lessonSel.innerHTML = opts.map(function (opt) {
      const sel = opt.key === targetKey ? ' selected' : '';
      return '<option value="' + escapeHtml(opt.key) + '"' + sel + '>' + escapeHtml(opt.label) + '</option>';
    }).join('');

    const chosenOpt = opts.find(function (o) { return o.key === lessonSel.value; }) || opts[0];
    if (titleInp && chosenOpt) {
      titleInp.value = 'Ôn từ vựng — ' + chosenOpt.title;
    }

    if (classSel) {
      const availableClasses = getAvailableClasses();
      const classOpts = ['<option value="all">Tất cả các lớp học (' + state.students.length + ' học sinh)</option>'];
      availableClasses.forEach(function (cls) {
        const countInClass = state.students.filter(function (s) { return (s.class_name || '').trim() === cls; }).length;
        const sel = (cls === ui.selectedClass && cls !== 'all') ? ' selected' : '';
        classOpts.push('<option value="' + escapeHtml(cls) + '"' + sel + '>' + escapeHtml(cls) + ' (' + countInClass + ' HS)</option>');
      });
      classSel.innerHTML = classOpts.join('');
    }

    if (dueInp && !dueInp.value) {
      const now = new Date();
      now.setDate(now.getDate() + 3);
      dueInp.value =
        String(now.getDate()).padStart(2, '0') + '/' +
        String(now.getMonth() + 1).padStart(2, '0') + '/' +
        now.getFullYear();
    }

    if (noteInp && !noteInp.value) {
      noteInp.value = 'Các em ôn thẻ Flashcard, tập viết nét chữ và hoàn thành bài Luyện Trắc Nghiệm đạt từ 80% trở lên nhé!';
    }

    renderAssignVocabActiveDeliveries(lessonSel.value);
    modal.classList.add('is-open', 'is-visible');
  }

  function formatVocabSourceLabelForTeacher(sourceKey, lessonsList) {
    const key = String(sourceKey || '').trim();
    if (key === 'hsk-1') return 'HSK 1 (3.0)';
    if (key === 'hsk-2') return 'HSK 2 (3.0)';
    if (key === 'hsk-3') return 'HSK 3 (3.0)';
    if (key === 'all-lessons') return 'Tổng hợp';
    const found = (lessonsList || []).find(function (l) {
      return String(l.lesson_id || '').trim() === key;
    });
    return found ? (found.tag || found.title || key) : key;
  }

  function formatVocabPracticeBreakdown(stats, lessonsList) {
    const bySource = (stats && stats.bySource) || {};
    const keys = Object.keys(bySource).filter(function (k) {
      return (Number(bySource[k] && bySource[k].count) || 0) > 0;
    });
    if (keys.length === 0) return 'Chưa có lượt luyện tập nào';
    return keys.map(function (k) {
      const entry = bySource[k];
      return formatVocabSourceLabelForTeacher(k, lessonsList) + ': ' + entry.count + ' lần';
    }).join(' · ');
  }

  function renderTeacherVocabProgress() {
    const panel = document.getElementById('teacher-vocab-progress-panel');
    const summaryBadge = document.getElementById('teacher-vocab-progress-summary');
    const body = document.getElementById('teacher-vocab-progress-body');
    const toggleBtn = document.getElementById('btn-toggle-vocab-progress');
    const assignFilter = document.getElementById('teacher-vocab-assign-filter');
    const statusFilter = document.getElementById('teacher-vocab-status-filter');
    const btnRevoke = document.getElementById('btn-revoke-selected-vocab-task');
    const metaEl = document.getElementById('teacher-vocab-task-meta');
    const tbody = document.getElementById('teacher-vocab-progress-tbody');
    if (!panel) return;

    const activeTasks = getVocabDeliveries(null).active;
    const allStudents = state.students || [];
    if (activeTasks.length === 0 && allStudents.length === 0) {
      panel.style.display = 'none';
      return;
    }

    panel.style.display = 'block';
    if (toggleBtn) {
      toggleBtn.textContent = ui.vocabProgressExpanded ? 'Thu gọn bảng theo dõi' : 'Xem bảng tiến độ & số lần luyện';
    }
    if (body) {
      body.style.display = ui.vocabProgressExpanded ? 'block' : 'none';
    }

    const isValidTaskSelection = activeTasks.some(function (t) {
      return t.assignment_id === ui.selectedVocabAsgFilter;
    });
    if (ui.selectedVocabAsgFilter !== '__ALL_PRACTICE__' && !isValidTaskSelection) {
      ui.selectedVocabAsgFilter = activeTasks.length > 0 ? activeTasks[0].assignment_id : '__ALL_PRACTICE__';
    }

    if (assignFilter) {
      const taskOptionsHtml = activeTasks.map(function (t) {
        const clsLabel = t.class_name === 'all' ? 'Tất cả lớp' : t.class_name;
        const sel = t.assignment_id === ui.selectedVocabAsgFilter ? ' selected' : '';
        return '<option value="' + escapeHtml(t.assignment_id) + '"' + sel + '>[' + escapeHtml(clsLabel) + '] ' + escapeHtml(t.title) + '</option>';
      }).join('');
      const allSel = ui.selectedVocabAsgFilter === '__ALL_PRACTICE__' ? ' selected' : '';
      assignFilter.innerHTML =
        taskOptionsHtml +
        '<option value="__ALL_PRACTICE__"' + allSel + '>Thống kê số lần tự luyện tập (Tất cả nguồn từ vựng)</option>';
    }

    const isAllMode = ui.selectedVocabAsgFilter === '__ALL_PRACTICE__' || activeTasks.length === 0;
    if (btnRevoke) {
      btnRevoke.style.display = isAllMode ? 'none' : '';
    }

    const activeTask = isAllMode
      ? null
      : (activeTasks.find(function (t) { return t.assignment_id === ui.selectedVocabAsgFilter; }) || activeTasks[0]);
    const targetStudents = isAllMode
      ? allStudents
      : allStudents.filter(function (st) {
          const tCls = String(activeTask.class_name || '').trim();
          if (!tCls || tCls === 'all') return true;
          return String(st.class_name || '').trim().toLowerCase() === tCls.toLowerCase();
        });

    const lessonsList = getLessons();
    let completedCount = 0;
    let totalSessions = 0;

    const rowsData = targetStudents.map(function (st) {
      const stuStats = window.StudySnapStore && typeof window.StudySnapStore.getStudentVocabPracticeStats === 'function'
        ? window.StudySnapStore.getStudentVocabPracticeStats(state, st.student_id)
        : { totalCount: 0, bySource: {}, byAssignment: {}, lastSubmittedAt: '' };

      if (isAllMode) {
        const practiceCount = Math.max(0, Number(stuStats.totalCount || 0) || 0);
        const isDone = practiceCount > 0;
        if (isDone) completedCount++;
        totalSessions += practiceCount;
        return {
          student: st,
          isDone: isDone,
          practiceCount: practiceCount,
          resultText: formatVocabPracticeBreakdown(stuStats, lessonsList),
          updatedAt: stuStats.lastSubmittedAt || '—'
        };
      }

      const sub = findSubmission(activeTask.assignment_id, st.student_id);
      const isDone = Boolean(sub);
      if (isDone) completedCount++;
      const taskCount = Math.max(
        Number((stuStats.byAssignment && stuStats.byAssignment[activeTask.assignment_id]) || 0) || 0,
        sub ? (Number(sub.practice_count || 0) || 1) : 0
      );
      totalSessions += taskCount;

      const srcEntry = activeTask.lesson_id && stuStats.bySource ? stuStats.bySource[activeTask.lesson_id] : null;
      const srcCount = srcEntry ? Math.max(0, Number(srcEntry.count || 0) || 0) : 0;

      const parts = [];
      if (sub) {
        if (sub.score !== undefined && sub.score !== '') parts.push('Điểm: ' + sub.score + '%');
        if (sub.media_duration) parts.push('(' + sub.media_duration + ')');
        if (sub.student_note) parts.push(sub.student_note);
        if (parts.length === 0) parts.push('Đã xác nhận ôn từ');
      } else if (srcCount > 0) {
        parts.push('Đã tự ôn nguồn này ' + srcCount + ' lần (chưa bấm xác nhận bài)');
      } else {
        parts.push('—');
      }

      return {
        student: st,
        isDone: isDone,
        practiceCount: taskCount,
        resultText: parts.join(' '),
        updatedAt: (sub && sub.submitted_at) || (srcEntry && srcEntry.lastSubmittedAt) || '—'
      };
    });

    if (summaryBadge) {
      if (isAllMode) {
        summaryBadge.textContent =
          'Tổng hợp tự luyện • ' + completedCount + '/' + targetStudents.length + ' HS đã luyện · ' + totalSessions + ' lượt';
      } else {
        summaryBadge.textContent =
          activeTasks.length + ' bài đang giao • ' + completedCount + '/' + targetStudents.length + ' HS đã xong · ' + totalSessions + ' lượt luyện';
      }
    }

    if (metaEl) {
      if (isAllMode) {
        metaEl.innerHTML =
          'Chế độ: <strong>Thống kê tổng hợp toàn bộ nguồn từ vựng</strong> · Học sinh đã luyện: <strong>' +
          completedCount + '/' + targetStudents.length + '</strong> · Tổng lượt luyện: <strong class="tabular-nums">' +
          totalSessions + ' lần</strong>';
      } else {
        const clsText = activeTask.class_name === 'all' ? 'Tất cả các lớp' : activeTask.class_name;
        metaEl.innerHTML =
          'Lớp nhận bài: <strong>' + escapeHtml(clsText) + '</strong> · Hạn: <strong class="tabular-nums">' +
          escapeHtml(activeTask.due_date || 'Không giới hạn') + '</strong> · Đã hoàn thành: <strong>' +
          completedCount + '/' + targetStudents.length + '</strong> HS · Tổng số lần luyện: <strong class="tabular-nums">' +
          totalSessions + ' lần</strong>';
      }
    }

    if (!tbody) return;
    const filterVal = statusFilter ? statusFilter.value : 'all';
    const visibleRows = rowsData.filter(function (r) {
      if (filterVal === 'completed') return r.isDone;
      if (filterVal === 'missing') return !r.isDone;
      return true;
    });

    if (visibleRows.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--color-muted-foreground);">Không có học sinh nào trong bộ lọc này.</td></tr>';
      return;
    }

    tbody.innerHTML = visibleRows.map(function (r) {
      const st = r.student;
      const statusHtml = r.isDone
        ? '<span class="status-badge status-graded">' + (isAllMode ? 'Đã luyện tập' : 'Đã hoàn thành') + '</span>'
        : '<span class="status-badge status-missing">' + (isAllMode ? 'Chưa luyện' : 'Chưa làm') + '</span>';
      const countBadgeHtml =
        '<span class="vocab-practice-count-chip' + (r.practiceCount > 0 ? ' is-active' : '') + ' tabular-nums">' +
          r.practiceCount + ' lần' +
        '</span>';
      return (
        '<tr>' +
          '<td><strong>' + escapeHtml(st.full_name) + '</strong> <span style="font-size:0.75rem;color:var(--color-muted-foreground);">(' + escapeHtml(st.student_id) + ')</span></td>' +
          '<td>' + escapeHtml(st.class_name || '') + '</td>' +
          '<td>' + statusHtml + '</td>' +
          '<td>' + countBadgeHtml + '</td>' +
          '<td style="font-size:0.8125rem;">' + escapeHtml(r.resultText) + '</td>' +
          '<td class="tabular-nums" style="font-size:0.8125rem;color:var(--color-muted-foreground);">' + escapeHtml(r.updatedAt) + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function ensureVocabSuiteConfigured() {
    if (!window.StudySnapVocabSuite || typeof window.StudySnapVocabSuite.configure !== 'function') return;
    if (ui.vocabSuiteConfigured) return;
    ui.vocabSuiteConfigured = true;
    window.StudySnapVocabSuite.configure({
      isTeacher: true,
      getLessons: getLessons,
      getVocabularyItems: function () { return state.vocabulary || []; },
      onDeleteVocab: async function (vocabId, triggerBtn) {
        const target = (state.vocabulary || []).find(function (v) { return String(v.vocab_id) === String(vocabId); });
        if (!target) return;
        await runWithLoading(triggerBtn, 'Đang lưu trữ...', async function () {
          await window.StudySnapStore.deleteVocabulary(state, { vocab_id: vocabId });
        });
        renderAll();
        showToast('Đã chuyển từ "' + target.word + '" vào Kho lưu trữ.');
      },
      onSourceChange: function (snap) {
        if (snap && snap.sourceKey) ui.selectedLesson = snap.sourceKey;
        renderVocabDeliveryBar();
      },
      onRequestAddVocab: function (sourceKey) {
        const box = document.getElementById('teacher-manual-vocab-box');
        const sel = document.getElementById('new-vocab-lesson');
        const wrap = document.getElementById('new-vocab-custom-lesson-wrap');
        if (sel && sourceKey && !isBuiltInVocabBankKey(sourceKey)) {
          const hasOpt = Array.from(sel.options || []).some(function (o) { return o.value === sourceKey; });
          if (hasOpt) sel.value = sourceKey;
        }
        if (wrap && sel) {
          wrap.style.display = sel.value === '__new__' ? 'block' : 'none';
        }
        if (box) {
          box.style.display = 'block';
          const customInp = document.getElementById('new-vocab-custom-lesson-title');
          const wordInp = document.getElementById('new-vocab-word');
          if (sel && sel.value === '__new__' && customInp) customInp.focus();
          else if (wordInp) wordInp.focus();
        }
      }
    });
  }

  function populateLessonDropdown(selectEl, currentValue) {
    if (!selectEl) return;
    const lessons = getLessons();
    const chosen = (currentValue && lessons.some(function (l) { return l.lesson_id === currentValue; }))
      ? currentValue
      : (lessons[0] ? lessons[0].lesson_id : '__new__');
    const html = lessons.map(function (ls) {
      const sel = ls.lesson_id === chosen ? ' selected' : '';
      return '<option value="' + escapeHtml(ls.lesson_id) + '"' + sel + '>' + escapeHtml(ls.title) + '</option>';
    }).join('') + '<option value="__new__"' + (chosen === '__new__' ? ' selected' : '') + '>+ Tạo bài học mới...</option>';
    selectEl.innerHTML = html;
  }

  function renderContentAndExitLogsTab() {
    const newVocabLessonSelect = document.getElementById('new-vocab-lesson');
    if (newVocabLessonSelect) {
      const lessons = getLessons();
      const firstLessonId = lessons[0] ? lessons[0].lesson_id : '__new__';
      const prevVal = newVocabLessonSelect.value && newVocabLessonSelect.value !== '__new__' && lessons.some(function (l) { return l.lesson_id === newVocabLessonSelect.value; })
        ? newVocabLessonSelect.value
        : ((ui.selectedLesson && !isBuiltInVocabBankKey(ui.selectedLesson) && lessons.some(function (l) { return l.lesson_id === ui.selectedLesson; }))
          ? ui.selectedLesson
          : firstLessonId);
      populateLessonDropdown(newVocabLessonSelect, prevVal);
      const customWrap = document.getElementById('new-vocab-custom-lesson-wrap');
      if (customWrap) {
        customWrap.style.display = newVocabLessonSelect.value === '__new__' ? 'block' : 'none';
      }
    }

    ensureVocabSuiteConfigured();
    if (window.StudySnapVocabSuite && typeof window.StudySnapVocabSuite.render === 'function') {
      window.StudySnapVocabSuite.render(false);
    }
    renderVocabDeliveryBar();
    renderTeacherVocabProgress();
  }

  function exportMatrixToCsv() {
    const exportAsgs = getMatrixAssignments();
    const exportStudents = getFilteredStudents();
    const headers = ['Mã HS', 'Họ và tên', 'Tài khoản'];
    exportAsgs.forEach(function (asg) {
      const prefix = '[' + (asg.session_tag || 'Buổi 1') + '] ' + (asg.lesson_tag || asg.title);
      headers.push(prefix + ' - Trạng thái');
      headers.push(prefix + ' - Điểm');
      headers.push(prefix + ' - Nhận xét của GV');
    });

    const rows = [headers];
    exportStudents.forEach(function (st) {
      const row = [st.student_id, st.full_name, st.username || st.student_id.toLowerCase()];
      exportAsgs.forEach(function (asg) {
        const attempts = getSubmissionAttempts(asg.assignment_id, st.student_id);
        const sub = attempts.length ? attempts[attempts.length - 1] : null;
        const attNum = sub ? Math.max(attempts.length, Number(sub.attempt_number || 1) || 1) : 0;
        let stText = sub
          ? (sub.status === 'resubmit_required' ? 'Cần nộp lại' : (sub.status === 'graded' ? 'Đã chữa' : 'Đã nộp - Chờ chữa'))
          : 'Chưa làm';
        if (sub && attNum > 1) {
          stText = 'Lần ' + attNum + ' - ' + stText;
        }
        row.push(stText);
        row.push(sub && sub.score ? String(sub.score) : '');
        row.push(sub && sub.teacher_comment ? String(sub.teacher_comment) : '');
      });
      rows.push(row);
    });

    const csvContent = '\uFEFF' + rows.map(function (r) {
      return r.map(function (cell) {
        return '"' + String(cell || '').replace(/"/g, '""') + '"';
      }).join(',');
    }).join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'StudySnap_Bang_Tong_Hop_BVN.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Đã xuất file Excel (CSV) Bảng tổng hợp tiến độ & nhận xét BVN!');
  }

  // =========================================================================
  // TAB 1: QUẢN LÝ BÀI LUYỆN TẬP CUỐI BUỔI (FORM BUILDER)
  // =========================================================================
  function flushDirtyPracticeBeforeSwitch(prevEx) {
    if (!prevEx || !isPracticeExerciseDirty(prevEx.exercise_id)) return;
    if (typeof collectExerciseFromDom === 'function') {
      collectExerciseFromDom();
    }
    persistPracticeBackupToLocal(prevEx);
    runPracticeAutoSave(prevEx.exercise_id);
  }

  function formatPracticeLevelLabel(name) {
    const n = String(name || '').trim();
    if (!n) return 'Chưa xếp trình độ';
    if (/^(trình độ|giáo trình|khác|đề khác|chưa)/i.test(n)) return n;
    if (/^(boya|msutong)/i.test(n)) return 'Giáo trình ' + n;
    return 'Trình độ ' + n;
  }

  function isExplicitPracticeLevelMode() {
    return Boolean(
      state.hasExplicitPracticeLevels ||
      (Array.isArray(state.practiceLevels) && state.practiceLevels.length > 0)
    );
  }

  function getConfiguredPracticeLevels() {
    const raw = Array.isArray(state.practiceLevels) ? state.practiceLevels : [];
    return raw
      .filter(function (l) { return l && String(l.level_name || '').trim(); })
      .slice()
      .sort(function (a, b) {
        return Number(a.sort_order || 100) - Number(b.sort_order || 100);
      });
  }

  function inferHeuristicLevelMeta(ex) {
    if (!ex) {
      return { key: 'level:HSK 1', label: 'Trình độ HSK 1', shortLabel: 'HSK 1', order: 10 };
    }
    const text = (String(ex.title || '') + ' ' + String(ex.lesson_tag || '')).trim();
    const activeDeliveries = getExerciseDeliveries(ex.exercise_id).active;
    const assignedClassNames = activeDeliveries
      .map(function (a) { return String(a.class_name || '').trim(); })
      .filter(function (c) { return c && c.toLowerCase() !== 'all'; });

    if (/boya|博雅/i.test(text)) {
      const volMatch = text.match(/boya\s*([12])|t[ậa]p\s*([12])/i);
      const vol = (volMatch && (volMatch[1] || volMatch[2])) || '1';
      return {
        key: 'level:Boya ' + vol,
        label: 'Giáo trình Boya ' + vol,
        shortLabel: 'Boya ' + vol,
        order: 40 + Number(vol)
      };
    }

    if (/msutong/i.test(text)) {
      const volMatch = text.match(/msutong[^0-9]*?(?:quy[ểe]n|q|t[ậa]p)?\s*([1-6])|quy[ểe]n\s*([1-6])/i);
      const vol = (volMatch && (volMatch[1] || volMatch[2])) || '2';
      return {
        key: 'level:MSUTONG Quyển ' + vol,
        label: 'Giáo trình MSUTONG Quyển ' + vol,
        shortLabel: 'MSUTONG Quyển ' + vol,
        order: 50 + Number(vol)
      };
    }

    const hskTextMatch = text.match(/hsk\s*([1-6])/i);
    if (hskTextMatch) {
      const n = hskTextMatch[1];
      return {
        key: 'level:HSK ' + n,
        label: 'Trình độ HSK ' + n,
        shortLabel: 'HSK ' + n,
        order: Number(n) * 10
      };
    }

    for (let i = 0; i < assignedClassNames.length; i++) {
      const clsHsk = assignedClassNames[i].match(/hsk\s*([1-6])/i);
      if (clsHsk) {
        const n = clsHsk[1];
        return {
          key: 'level:HSK ' + n,
          label: 'Trình độ HSK ' + n,
          shortLabel: 'HSK ' + n,
          order: Number(n) * 10
        };
      }
    }

    if (/ngữ\s*âm|^bài\s*\d+\b|AI小语|我叫李文|我是中国人|有两个孩子|今天我休息/i.test(text)) {
      return { key: 'level:HSK 1', label: 'Trình độ HSK 1', shortLabel: 'HSK 1', order: 10 };
    }

    if (assignedClassNames.length > 0) {
      return {
        key: 'level:cls:' + assignedClassNames[0],
        label: assignedClassNames[0],
        shortLabel: assignedClassNames[0],
        order: 70
      };
    }

    return { key: 'level:other', label: 'Đề khác / Tổng hợp', shortLabel: 'Khác', order: 95 };
  }

  function computeLevelOrderByName(name) {
    const clean = String(name || '').trim();
    const hskM = clean.match(/hsk\s*([1-6])/i);
    if (hskM) return Number(hskM[1]) * 10;
    const boyaM = clean.match(/boya\s*([12])/i);
    if (boyaM) return 40 + Number(boyaM[1]);
    const msutongM = clean.match(/msutong[^0-9]*?(?:quy[ểe]n|q|t[ậa]p)?\s*([1-6])/i);
    if (msutongM) return 50 + Number(msutongM[1]);
    return 80;
  }

  function inferPracticeLevelMeta(ex) {
    if (!ex) {
      const firstCfg = getConfiguredPracticeLevels()[0];
      if (firstCfg) {
        return {
          key: 'level:' + firstCfg.level_name,
          label: formatPracticeLevelLabel(firstCfg.level_name),
          shortLabel: firstCfg.level_name,
          order: Number(firstCfg.sort_order || 10)
        };
      }
      return { key: 'level:HSK 1', label: 'Trình độ HSK 1', shortLabel: 'HSK 1', order: 10 };
    }

    const explicitLvl = String(ex.level_name || '').trim();
    const cfgLevels = getConfiguredPracticeLevels();
    if (explicitLvl) {
      const cfgMatch = cfgLevels.find(function (l) {
        return String(l.level_name || '').trim().toLowerCase() === explicitLvl.toLowerCase();
      });
      const resolvedName = cfgMatch ? cfgMatch.level_name : explicitLvl;
      const ord = cfgMatch ? Number(cfgMatch.sort_order || 100) : computeLevelOrderByName(resolvedName);
      return {
        key: 'level:' + resolvedName,
        label: formatPracticeLevelLabel(resolvedName),
        shortLabel: resolvedName,
        order: ord
      };
    }

    if (isExplicitPracticeLevelMode()) {
      return {
        key: 'level:__unassigned__',
        label: 'Chưa xếp trình độ',
        shortLabel: 'Chưa xếp trình độ',
        order: 999
      };
    }

    return inferHeuristicLevelMeta(ex);
  }

  function materializeImplicitPracticeLevelsIfNeeded() {
    if (isExplicitPracticeLevelMode()) {
      if (!Array.isArray(state.practiceLevels)) state.practiceLevels = [];
      return;
    }
    const levelMap = {};
    const exList = Array.isArray(state.practiceExercises) ? state.practiceExercises : [];
    exList.forEach(function (ex) {
      const meta = inferHeuristicLevelMeta(ex);
      const cleanName = meta.shortLabel;
      if (!String(ex.level_name || '').trim()) {
        ex.level_name = cleanName;
      }
      const key = cleanName.toLowerCase();
      if (!levelMap[key]) {
        levelMap[key] = {
          level_id: 'LVL_' + (Object.keys(levelMap).length + 1) + '_' + Date.now(),
          level_name: cleanName,
          sort_order: meta.order
        };
      }
    });
    state.practiceLevels = Object.values(levelMap)
      .sort(function (a, b) { return a.sort_order - b.sort_order; })
      .map(function (lvl, idx) {
        lvl.sort_order = (idx + 1) * 10;
        return lvl;
      });
    state.hasExplicitPracticeLevels = true;
    window.StudySnapStore.saveState(state);
  }

  function getSelectablePracticeLevelNames() {
    const cfg = getConfiguredPracticeLevels();
    if (cfg.length > 0 || isExplicitPracticeLevelMode()) {
      return cfg.map(function (l) { return l.level_name; });
    }
    const seen = {};
    const derived = [];
    (state.practiceExercises || []).forEach(function (ex) {
      const meta = inferPracticeLevelMeta(ex);
      if (meta.key === 'level:__unassigned__') return;
      const k = meta.shortLabel.toLowerCase();
      if (!seen[k]) {
        seen[k] = true;
        derived.push({ name: meta.shortLabel, order: meta.order });
      }
    });
    derived.sort(function (a, b) { return a.order - b.order; });
    return derived.map(function (d) { return d.name; });
  }

  function populatePracticeLevelSelectOptions(selectEl, currentLevelName, emptyOptionLabel) {
    if (!selectEl) return;
    const names = getSelectablePracticeLevelNames().slice();
    const curClean = String(currentLevelName || '').trim();
    if (curClean && !names.some(function (n) { return n.toLowerCase() === curClean.toLowerCase(); })) {
      names.push(curClean);
    }
    const html = names.map(function (name) {
      return '<option value="' + escapeHtml(name) + '">' + escapeHtml(name) + '</option>';
    }).join('') + '<option value="">' + escapeHtml(emptyOptionLabel || '(Chưa xếp trình độ)') + '</option>';
    selectEl.innerHTML = html;
    selectEl.value = curClean || '';
  }

  function getPracticeExerciseSortWeight(ex) {
    const levelMeta = inferPracticeLevelMeta(ex);
    const tag = String((ex && ex.lesson_tag) || '').trim();
    const title = String((ex && ex.title) || '').trim();
    const text = (tag + ' ' + title).trim();

    const isAudio = /ngữ\s*âm|nghe\s*nói|pinyin/i.test(text);
    const isTest = /\btest\b|kiểm\s*tra\s*giữa|mini\s*test/i.test(text);
    const isFinal = /cuối\s*khóa|tổng\s*hợp|nâng\s*cao|\bđề\s*\d+/i.test(text);
    const baiMatch = text.match(/bài\s*(\d+)/i);
    const testOrExamMatch = text.match(/(?:test|đề)\s*(\d+)/i);

    let trackRank = 5;
    let num = 999;
    if (!isAudio && !isTest && !isFinal && baiMatch) {
      trackRank = 1;
      num = parseInt(baiMatch[1], 10) || 999;
    } else if (isAudio && !isTest) {
      trackRank = 2;
      num = baiMatch ? (parseInt(baiMatch[1], 10) || 999) : (testOrExamMatch ? (parseInt(testOrExamMatch[1], 10) || 999) : 999);
    } else if (isTest) {
      trackRank = 3;
      num = testOrExamMatch ? (parseInt(testOrExamMatch[1], 10) || 999) : (baiMatch ? (parseInt(baiMatch[1], 10) || 999) : 999);
    } else if (isFinal) {
      trackRank = 4;
      num = testOrExamMatch ? (parseInt(testOrExamMatch[1], 10) || 999) : (baiMatch ? (parseInt(baiMatch[1], 10) || 999) : 999);
    } else if (baiMatch) {
      num = parseInt(baiMatch[1], 10) || 999;
    }

    return {
      levelOrder: levelMeta.order,
      trackRank: trackRank,
      num: num,
      title: title,
      score: Number((ex && ex.total_score) || 0) || 0
    };
  }

  function sortPracticeExercisesNaturally(list) {
    return (list || []).slice().sort(function (a, b) {
      const wA = getPracticeExerciseSortWeight(a);
      const wB = getPracticeExerciseSortWeight(b);
      if (wA.levelOrder !== wB.levelOrder) return wA.levelOrder - wB.levelOrder;
      if (wA.trackRank !== wB.trackRank) return wA.trackRank - wB.trackRank;
      if (wA.num !== wB.num) return wA.num - wB.num;
      const cmp = wA.title.localeCompare(wB.title, 'vi', { numeric: true, sensitivity: 'base' });
      if (cmp !== 0) return cmp;
      return wB.score - wA.score;
    });
  }

  function filterPracticeExercises(list, classFilter, levelFilter) {
    let result = (list || []).slice();
    const cleanClass = String(classFilter || 'all').trim() || 'all';
    const cleanLevel = String(levelFilter || 'all').trim() || 'all';

    if (cleanClass === 'unassigned') {
      result = result.filter(function (e) {
        return getExerciseDeliveries(e.exercise_id).active.length === 0;
      });
    } else if (cleanClass.indexOf('class:') === 0) {
      const targetClassLower = cleanClass.slice(6).trim().toLowerCase();
      result = result.filter(function (e) {
        const active = getExerciseDeliveries(e.exercise_id).active;
        return active.some(function (a) {
          const c = String(a.class_name || '').trim().toLowerCase();
          return c === 'all' || c === targetClassLower;
        });
      });
    }

    if (cleanLevel.indexOf('level:') === 0) {
      result = result.filter(function (e) {
        return inferPracticeLevelMeta(e).key === cleanLevel;
      });
    }

    return result;
  }

  function ensurePracticeFilterIncludesExercise(exId) {
    if (!exId) return;
    if (ui.practiceClassFilter === 'all' && ui.practiceLevelFilter === 'all') return;
    const target = (state.practiceExercises || []).find(function (e) {
      return e.exercise_id === exId;
    });
    if (!target) return;
    if (ui.practiceClassFilter !== 'all' && filterPracticeExercises([target], ui.practiceClassFilter, 'all').length === 0) {
      ui.practiceClassFilter = 'all';
    }
    if (ui.practiceLevelFilter !== 'all' && filterPracticeExercises([target], 'all', ui.practiceLevelFilter).length === 0) {
      ui.practiceLevelFilter = 'all';
    }
  }

  function getActivePracticeExercise() {
    if (!Array.isArray(state.practiceExercises) || state.practiceExercises.length === 0) {
      ui.selectedPracticeExId = null;
      return null;
    }

    const sortedAll = sortPracticeExercisesNaturally(state.practiceExercises);
    let filtered = filterPracticeExercises(sortedAll, ui.practiceClassFilter, ui.practiceLevelFilter);
    if (filtered.length === 0 && ui.practiceLevelFilter && ui.practiceLevelFilter.indexOf('level:') === 0) {
      const levelPool = filterPracticeExercises(sortedAll, 'all', ui.practiceLevelFilter);
      const isConfiguredEmpty = getConfiguredPracticeLevels().some(function (pl) {
        return ('level:' + pl.level_name) === ui.practiceLevelFilter;
      });
      if (levelPool.length === 0 && isConfiguredEmpty) {
        ui.practiceClassFilter = 'all';
        ui.selectedPracticeExId = null;
        return null;
      }
    }
    if (filtered.length === 0 && ui.practiceLevelFilter !== 'all') {
      ui.practiceLevelFilter = 'all';
      filtered = filterPracticeExercises(sortedAll, ui.practiceClassFilter, 'all');
    }
    if (filtered.length === 0 && ui.practiceClassFilter !== 'all') {
      ui.practiceClassFilter = 'all';
      filtered = filterPracticeExercises(sortedAll, 'all', ui.practiceLevelFilter);
    }
    if (filtered.length === 0) {
      ui.practiceClassFilter = 'all';
      ui.practiceLevelFilter = 'all';
      filtered = sortedAll;
    }

    const found = filtered.find(function (e) {
      return e.exercise_id === ui.selectedPracticeExId;
    });
    if (found) return found;

    ui.selectedPracticeExId = filtered[0].exercise_id;
    return filtered[0];
  }

  function createFreshPracticeExercise(title, tag, withTemplate, explicitLevelName) {
    const titleInp = document.getElementById('ex-meta-title');
    const tagInp = document.getElementById('ex-meta-tag');
    const lvlInp = document.getElementById('ex-meta-level');
    const resolvedTitle =
      (title && String(title).trim()) ||
      (titleInp && titleInp.value.trim()) ||
      (withTemplate ? 'Bài luyện tập cuối buổi — HSK 1: Bài 1' : 'Bài luyện tập cuối buổi — Bài 1');
    const resolvedTag =
      (tag && String(tag).trim()) || (tagInp && tagInp.value.trim()) || 'Bài 1';
    const filterLvl = (ui.practiceLevelFilter && ui.practiceLevelFilter.indexOf('level:') === 0 && ui.practiceLevelFilter !== 'level:__unassigned__')
      ? ui.practiceLevelFilter.slice(6)
      : '';
    const resolvedLevel = explicitLevelName !== undefined
      ? String(explicitLevelName || '').trim()
      : (filterLvl || (lvlInp ? lvlInp.value.trim() : '') || (getConfiguredPracticeLevels()[0] ? getConfiguredPracticeLevels()[0].level_name : ''));

    const newEx = withTemplate
      ? createTemplateExercise(resolvedTitle, resolvedTag)
      : {
          exercise_id: 'EX_' + Date.now(),
          title: resolvedTitle,
          lesson_tag: resolvedTag,
          level_name: resolvedLevel,
          total_score: 0,
          thresholds: { good: 1, very_good: 1 },
          sections: []
        };
    if (resolvedLevel && !newEx.level_name) {
      newEx.level_name = resolvedLevel;
    }

    if (!Array.isArray(state.practiceExercises)) state.practiceExercises = [];
    state.practiceExercises.push(newEx);
    ui.selectedPracticeExId = newEx.exercise_id;
    ensurePracticeFilterIncludesExercise(newEx.exercise_id);
    return newEx;
  }

  function switchPracticeSubView(view) {
    const resolvedView = (view === 'submissions' || view === 'progress') ? view : 'builder';
    ui.practiceCurrentView = resolvedView;
    const btnBuilder = document.getElementById('subtab-btn-builder');
    const btnSubs = document.getElementById('subtab-btn-submissions');
    const btnProgress = document.getElementById('subtab-btn-progress');
    const viewBuilder = document.getElementById('teacher-practice-view-builder');
    const viewSubs = document.getElementById('teacher-practice-view-submissions');
    const viewProgress = document.getElementById('teacher-practice-view-progress');

    if (btnBuilder) btnBuilder.classList.toggle('is-active', resolvedView === 'builder');
    if (btnSubs) btnSubs.classList.toggle('is-active', resolvedView === 'submissions');
    if (btnProgress) btnProgress.classList.toggle('is-active', resolvedView === 'progress');
    if (viewBuilder) viewBuilder.style.display = resolvedView === 'builder' ? 'block' : 'none';
    if (viewSubs) viewSubs.style.display = resolvedView === 'submissions' ? 'block' : 'none';
    if (viewProgress) viewProgress.style.display = resolvedView === 'progress' ? 'block' : 'none';
  }

  function createDefaultSection(type, sectionNum) {
    const timeId = Date.now();
    if (type === 'matching') {
      return {
        section_id: 'sec_matching_' + timeId,
        section_num: sectionNum,
        type: 'matching',
        title: 'Phần ' + sectionNum + ': Nối từ',
        description: 'Nối chữ Hán và phiên âm pinyin ở cột trái với nghĩa tiếng Việt tương ứng ở cột phải.',
        max_score: 2,
        data: {
          left: [
            { id: 1, hanzi: '', pinyin: '' },
            { id: 2, hanzi: '', pinyin: '' }
          ],
          right: [
            { id: 'A', text: '' },
            { id: 'B', text: '' }
          ],
          answer: { '1': 'A', '2': 'B' }
        }
      };
    } else if (type === 'multiple_choice') {
      return {
        section_id: 'sec_mc_' + timeId,
        section_num: sectionNum,
        type: 'multiple_choice',
        title: 'Phần ' + sectionNum + ': Trắc nghiệm',
        description: 'Chọn đáp án chính xác nhất cho từng câu hỏi.',
        max_score: 1,
        data: {
          items: [
            {
              id: 'MC_' + timeId,
              prompt: '',
              speakWord: '',
              options: ['', '', '', ''],
              correctIndex: 0,
              explanation: ''
            }
          ]
        }
      };
    } else if (type === 'fill_blank_wordbank') {
      return {
        section_id: 'sec_fill_' + timeId,
        section_num: sectionNum,
        type: 'fill_blank_wordbank',
        title: 'Phần ' + sectionNum + ': Điền từ có ngân hàng từ',
        description: 'Chọn từ trong ngân hàng từ để điền vào chỗ trống "____".',
        max_score: 1,
        data: {
          wordbank: [],
          items: [
            {
              id: 'FB_' + timeId,
              text: '',
              hint: '',
              answer: ''
            }
          ]
        }
      };
    } else if (type === 'error_correction') {
      return {
        section_id: 'sec_err_' + timeId,
        section_num: sectionNum,
        type: 'error_correction',
        title: 'Phần ' + sectionNum + ': Sửa câu sai',
        description: 'Mỗi câu có một lỗi sai ngữ pháp, viết lại câu đúng vào ô nhập.',
        max_score: 1,
        data: {
          items: [
            {
              id: 'ERR_' + timeId,
              wrong: '',
              situation: '',
              accepted: [],
              explanation: ''
            }
          ]
        }
      };
    } else if (type === 'translation') {
      return {
        section_id: 'sec_trans_' + timeId,
        section_num: sectionNum,
        type: 'translation',
        title: 'Phần ' + sectionNum + ': Dịch câu',
        description: 'Dịch câu theo đúng hướng yêu cầu (Việt → Trung hoặc Trung → Việt).',
        max_score: 1,
        data: {
          items: [
            {
              id: 'TR_' + timeId,
              direction: 'vi->zh',
              mode: 'exact',
              prompt: '',
              accepted: [],
              grading_note: '',
              explanation: ''
            }
          ]
        }
      };
    } else if (type === 'listening_mc') {
      return {
        section_id: 'sec_listen_' + timeId,
        section_num: sectionNum,
        type: 'listening_mc',
        title: 'Phần ' + sectionNum + ': Nghe hiểu',
        description: 'Nghe đoạn hội thoại và chọn đáp án chính xác nhất cho từng câu hỏi.',
        max_score: 2,
        data: {
          listening_mode: 'shared',
          context_label: 'Bài nghe',
          context_title: '',
          context_subtitle: 'Nghe đoạn hội thoại 2 lần và chọn đáp án đúng.',
          audio_label: 'Audio ' + sectionNum,
          audio_url: '',
          audio_duration: '00:45',
          items: [
            {
              id: 'LS_' + timeId + '_1',
              prompt: '',
              audio_label: '',
              audio_url: '',
              audio_duration: '00:25',
              options: ['', '', '', ''],
              correctIndex: 0,
              explanation: ''
            },
            {
              id: 'LS_' + timeId + '_2',
              prompt: '',
              audio_label: '',
              audio_url: '',
              audio_duration: '00:25',
              options: ['', '', '', ''],
              correctIndex: 0,
              explanation: ''
            }
          ]
        }
      };
    } else if (type === 'short_answer') {
      return {
        section_id: 'sec_sa_' + timeId,
        section_num: sectionNum,
        type: 'short_answer',
        title: 'Phần ' + sectionNum + ': Trả lời ngắn',
        description: 'Nghe audio/video hoặc xem hình và nhập đáp án ngắn vào từng câu.',
        max_score: 1,
        data: {
          image_url: '',
          youtube_id: '',
          youtube_url: '',
          audio_label: '',
          audio_url: '',
          audio_duration: '00:45',
          items: [
            {
              id: 'SA_' + timeId + '_1',
              prompt: '1. ',
              hint: '',
              mode: 'manual',
              accepted: [],
              grading_note: '',
              explanation: ''
            }
          ]
        }
      };
    }
  }

  function createTemplateExercise(title, tag) {
    const exId = 'EX_' + Date.now();
    return {
      exercise_id: exId,
      title: title,
      lesson_tag: tag || 'Bài mới',
      total_score: 35,
      thresholds: { very_good: 31, good: 25 },
      sections: [
        {
          section_id: 'sec_matching_' + Date.now() + '_1',
          section_num: 1,
          type: 'matching',
          title: 'Phần 1: Nối từ (10 điểm)',
          description: 'Nối chữ Hán và phiên âm pinyin ở cột trái với nghĩa tiếng Việt tương ứng ở cột phải.',
          max_score: 10,
          data: {
            left: [
              { id: 1, hanzi: '你', pinyin: 'nǐ' },
              { id: 2, hanzi: '好', pinyin: 'hǎo' },
              { id: 3, hanzi: '您', pinyin: 'nín' },
              { id: 4, hanzi: '你们', pinyin: 'nǐmen' },
              { id: 5, hanzi: '对不起', pinyin: 'duìbuqǐ' },
              { id: 6, hanzi: '没关系', pinyin: 'méi guānxi' },
              { id: 7, hanzi: '谢谢', pinyin: 'xièxie' },
              { id: 8, hanzi: '不客气', pinyin: 'bú kèqi' },
              { id: 9, hanzi: '再见', pinyin: 'zàijiàn' },
              { id: 10, hanzi: '老师', pinyin: 'lǎoshī' }
            ],
            right: [
              { id: 'A', text: 'Bạn, cậu' },
              { id: 'B', text: 'Tốt, khỏe' },
              { id: 'C', text: 'Ngài, ông, bà (kính cẩn)' },
              { id: 'D', text: 'Các bạn' },
              { id: 'E', text: 'Xin lỗi' },
              { id: 'F', text: 'Không sao' },
              { id: 'G', text: 'Cảm ơn' },
              { id: 'H', text: 'Đừng khách sáo' },
              { id: 'I', text: 'Tạm biệt' },
              { id: 'J', text: 'Thầy, cô giáo' }
            ],
            answer: {
              '1': 'A',
              '2': 'B',
              '3': 'C',
              '4': 'D',
              '5': 'E',
              '6': 'F',
              '7': 'G',
              '8': 'H',
              '9': 'I',
              '10': 'J'
            }
          }
        },
        {
          section_id: 'sec_mc_' + Date.now() + '_2',
          section_num: 2,
          type: 'multiple_choice',
          title: 'Phần 2: Trắc nghiệm (8 điểm)',
          description: 'Chọn đáp án chính xác nhất.',
          max_score: 8,
          data: {
            items: [
              {
                id: 'MC1',
                prompt: 'Khi hai âm tiết mang thanh 3 đi liền nhau như "你好 (nǐ hǎo)", âm tiết thứ nhất biến điệu thành thanh mấy?',
                speakWord: '你好',
                options: ['Thanh 2 (ní hǎo)', 'Thanh 1 (nī hāo)', 'Thanh 4 (nì hǎo)', 'Giữ nguyên thanh 3'],
                correctIndex: 0,
                explanation: 'Quy tắc 3 + 3 biến thành 2 + 3 (ní hǎo).'
              }
            ]
          }
        },
        {
          section_id: 'sec_fill_' + Date.now() + '_3',
          section_num: 3,
          type: 'fill_blank_wordbank',
          title: 'Phần 3: Điền từ có ngân hàng từ (7 điểm)',
          description: 'Chọn từ trong ngân hàng từ để điền vào chỗ trống "____".',
          max_score: 7,
          data: {
            wordbank: ['您', '好', '们', '对不起', '没关系', '谢谢', '再见'],
            items: [
              {
                id: 'FB1',
                text: '李老师，____好！',
                hint: 'Chào cô Lý ạ! (kính trọng)',
                answer: '您'
              }
            ]
          }
        },
        {
          section_id: 'sec_err_' + Date.now() + '_4',
          section_num: 4,
          type: 'error_correction',
          title: 'Phần 4: Sửa câu sai (5 điểm)',
          description: 'Viết lại câu đúng vào ô nhập.',
          max_score: 5,
          data: {
            items: [
              {
                id: 'ERR1',
                wrong: '大家们好！',
                situation: 'Chào mọi người trong lớp học',
                accepted: ['大家好！', '大家好'],
                explanation: 'Chữ 大家 đã là số nhiều, không thêm 们.'
              }
            ]
          }
        },
        {
          section_id: 'sec_trans_' + Date.now() + '_5',
          section_num: 5,
          type: 'translation',
          title: 'Phần 5: Dịch câu (5 điểm)',
          description: 'Dịch câu theo đúng hướng yêu cầu.',
          max_score: 5,
          data: {
            items: [
              {
                id: 'TR1',
                direction: 'vi->zh',
                mode: 'exact',
                prompt: 'Xin chào các bạn!',
                accepted: ['你们好！', '大家好！', '你们好', '大家好'],
                explanation: 'Câu chào các bạn là 你们好！ Hoặc 大家好！'
              }
            ]
          }
        }
      ]
    };
  }

  function collectExerciseFromDom() {
    const ex = getActivePracticeExercise();
    if (!ex) return;

    const metaFormEl = document.getElementById('teacher-exercise-meta-form');
    const renderedFormExId = metaFormEl ? String(metaFormEl.getAttribute('data-rendered-ex-id') || '').trim() : '';
    const builderListEl = document.getElementById('teacher-builder-sections-list');
    const renderedListExId = builderListEl ? String(builderListEl.getAttribute('data-rendered-ex-id') || '').trim() : '';
    if (
      (renderedFormExId && renderedFormExId !== ex.exercise_id) ||
      (renderedListExId && renderedListExId !== ex.exercise_id)
    ) {
      return;
    }

    function normalizeCollectedOptions(rawOpts, rawCorrectIdx) {
      const cleaned = (rawOpts || []).slice();
      while (cleaned.length > 2 && String(cleaned[cleaned.length - 1] || '').trim() === '') {
        cleaned.pop();
      }
      const finalOpts = cleaned.length > 0 ? cleaned : ['', '', '', ''];
      let idx = Number(rawCorrectIdx) || 0;
      if (finalOpts[idx] === '' && finalOpts.some(function (o) { return o !== ''; })) {
        const firstNonEmpty = finalOpts.findIndex(function (o) { return o !== ''; });
        if (firstNonEmpty >= 0) idx = firstNonEmpty;
      }
      if (idx < 0 || idx >= finalOpts.length) idx = 0;
      return { options: finalOpts, correctIndex: idx };
    }

    const titleInp = document.getElementById('ex-meta-title');
    const tagInp = document.getElementById('ex-meta-tag');
    const levelInp = document.getElementById('ex-meta-level');
    const goodInp = document.getElementById('ex-meta-thresh-good');
    const veryGoodInp = document.getElementById('ex-meta-thresh-verygood');

    if (titleInp && titleInp.value.trim()) ex.title = titleInp.value.trim();
    if (tagInp && tagInp.value.trim()) ex.lesson_tag = tagInp.value.trim();
    if (levelInp && levelInp.options && levelInp.options.length > 0 && isExplicitPracticeLevelMode()) {
      ex.level_name = String(levelInp.value || '').trim();
    }
    if (!ex.thresholds) ex.thresholds = { good: 25, very_good: 31 };
    if (goodInp) ex.thresholds.good = parseInt(goodInp.value, 10) || 25;
    if (veryGoodInp) ex.thresholds.very_good = parseInt(veryGoodInp.value, 10) || 31;

    document.querySelectorAll('[data-sec-card]').forEach(function (card) {
      const secId = card.getAttribute('data-sec-card');
      const sec = (ex.sections || []).find(function (s) {
        return s.section_id === secId;
      });
      if (!sec) return;

      const titleEl = card.querySelector('[data-sec-title]');
      const descEl = card.querySelector('[data-sec-desc]');
      const maxScoreEl = card.querySelector('[data-sec-score]');

      if (titleEl) sec.title = titleEl.value.trim();
      if (descEl) sec.description = descEl.value.trim();
      if (maxScoreEl) sec.max_score = parseInt(maxScoreEl.value, 10) || 1;

      if (sec.type === 'matching') {
        const left = [];
        const right = [];
        const answer = {};

        const rows = card.querySelectorAll('[data-match-row]');
        rows.forEach(function (row, idx) {
          const leftId = idx + 1;
          const rightId = String.fromCharCode(65 + idx);
          const hanzi = (row.querySelector('[data-pair-hanzi]') || {}).value || '';
          const pinyin = (row.querySelector('[data-pair-pinyin]') || {}).value || '';
          const meaning = (row.querySelector('[data-pair-meaning]') || {}).value || '';

          left.push({ id: leftId, hanzi: hanzi.trim(), pinyin: pinyin.trim() });
          right.push({ id: rightId, text: meaning.trim() });
          answer[String(leftId)] = rightId;
        });

        sec.data = { left: left, right: right, answer: answer };
      } else if (sec.type === 'multiple_choice') {
        const prevData = sec.data || {};
        const items = [];
        const qCards = card.querySelectorAll('[data-mc-qcard]');
        qCards.forEach(function (qCard, qIdx) {
          const itemId = qCard.getAttribute('data-mc-qcard') || 'MC_' + (qIdx + 1);
          const prompt = (qCard.querySelector('[data-mc-prompt]') || {}).value || '';
          const speak = (qCard.querySelector('[data-mc-speak]') || {}).value || '';
          const exp = (qCard.querySelector('[data-mc-exp]') || {}).value || '';

          const options = [];
          const optInputs = qCard.querySelectorAll('[data-mc-opt]');
          optInputs.forEach(function (optInp) {
            options.push(optInp.value.trim());
          });

          let correctIdx = 0;
          const checkedRadio = qCard.querySelector('input[type="radio"]:checked');
          if (checkedRadio) {
            correctIdx = parseInt(checkedRadio.value, 10) || 0;
          }
          const normMc = normalizeCollectedOptions(options, correctIdx);

          items.push({
            id: itemId,
            prompt: prompt.trim(),
            speakWord: speak.trim(),
            image_url: prevData.items && prevData.items[qIdx] && prevData.items[qIdx].image_url ? prevData.items[qIdx].image_url : undefined,
            options: normMc.options,
            correctIndex: normMc.correctIndex,
            explanation: exp.trim()
          });
        });
        const mcPassageEl = card.querySelector('[data-mc-passage]');
        const mcPassageVal = mcPassageEl ? mcPassageEl.value.trim() : String(prevData.passage || '').trim();
        const mcImgEl = card.querySelector('[data-sec-img-url]');
        const mcYtEl = card.querySelector('[data-sec-yt-url]');
        const prevMcImg = (sec.data && sec.data.image_url) || '';
        const prevMcYt = (sec.data && (sec.data.youtube_id || sec.data.youtube_url)) || '';
        const rawMcYt = mcYtEl ? mcYtEl.value.trim() : prevMcYt;
        const mcYtId = window.StudySnapGoogleForm ? window.StudySnapGoogleForm.extractYouTubeId(rawMcYt) : '';
        sec.data = {
          items: items
        };
        if (mcPassageVal) sec.data.passage = mcPassageVal;
        const resolvedMcImg = mcImgEl ? mcImgEl.value.trim() : prevMcImg;
        if (resolvedMcImg) sec.data.image_url = resolvedMcImg;
        if (mcYtId) {
          sec.data.youtube_id = mcYtId;
          sec.data.youtube_url = 'https://www.youtube.com/watch?v=' + mcYtId;
        }
      } else if (sec.type === 'fill_blank_wordbank') {
        const wbInput = card.querySelector('[data-fb-wordbank]');
        const rawWb = wbInput ? wbInput.value : '';
        const wordbank = [];
        rawWb
          .split(/[,;\n，；、]/)
          .map(function (w) {
            return w.trim();
          })
          .filter(Boolean)
          .forEach(function (w) {
            if (wordbank.indexOf(w) === -1) wordbank.push(w);
          });

        const items = [];
        const qCards = card.querySelectorAll('[data-fb-qcard]');
        qCards.forEach(function (qCard, qIdx) {
          const itemId = qCard.getAttribute('data-fb-qcard') || 'FB_' + (qIdx + 1);
          const rawText = (qCard.querySelector('[data-fb-text]') || {}).value || '';
          const normText = rawText
            .replace(/(?:_{2,}|＿{2,}|-{3,}|—{2,}|（[\s\u3000]*）|\(\s*\))/g, '____')
            .trim();
          const hint = (qCard.querySelector('[data-fb-hint]') || {}).value || '';
          const ans = ((qCard.querySelector('[data-fb-ans]') || {}).value || '').trim();
          if (ans && wordbank.indexOf(ans) === -1) {
            wordbank.push(ans);
          }

          items.push({
            id: itemId,
            text: normText,
            hint: hint.trim(),
            answer: ans
          });
        });
        sec.data = { wordbank: wordbank, items: items };
      } else if (sec.type === 'error_correction') {
        const prevErrItems = {};
        ((sec.data && sec.data.items) || []).forEach(function (it) {
          if (it && it.id) prevErrItems[it.id] = it;
        });
        const items = [];
        const qCards = card.querySelectorAll('[data-err-qcard]');
        qCards.forEach(function (qCard, qIdx) {
          const itemId = qCard.getAttribute('data-err-qcard') || 'ERR_' + (qIdx + 1);
          const prevItem = prevErrItems[itemId] || {};
          const wrong = (qCard.querySelector('[data-err-wrong]') || {}).value || '';
          const sit = (qCard.querySelector('[data-err-sit]') || {}).value || '';
          const accRaw = (qCard.querySelector('[data-err-acc]') || {}).value || '';
          const exp = (qCard.querySelector('[data-err-exp]') || {}).value || '';

          const accepted = accRaw
            .split(/[\/;]/)
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean);
          const nextItem = {
            id: itemId,
            wrong: wrong.trim(),
            situation: sit.trim(),
            accepted: accepted.length > 0 ? accepted : [accRaw.trim()],
            explanation: exp.trim()
          };
          if (Number(prevItem.points) > 0) nextItem.points = Number(prevItem.points);
          items.push(nextItem);
        });
        sec.data = { items: items };
      } else if (sec.type === 'translation') {
        const prevItemsById = {};
        ((sec.data && sec.data.items) || []).forEach(function (it) {
          if (it && it.id) prevItemsById[it.id] = it;
        });
        const items = [];
        const qCards = card.querySelectorAll('[data-tr-qcard]');
        qCards.forEach(function (qCard, qIdx) {
          const itemId = qCard.getAttribute('data-tr-qcard') || 'TR_' + (qIdx + 1);
          const prevItem = prevItemsById[itemId] || {};
          const dir = (qCard.querySelector('[data-tr-dir]') || {}).value || 'vi->zh';
          const mode = (qCard.querySelector('[data-tr-mode]') || {}).value || 'exact';
          const prompt = (qCard.querySelector('[data-tr-prompt]') || {}).value || '';
          const accRaw = (qCard.querySelector('[data-tr-acc]') || {}).value || '';
          const note = (qCard.querySelector('[data-tr-note]') || {}).value || '';
          const exp = (qCard.querySelector('[data-tr-exp]') || {}).value || '';

          const accepted = accRaw
            .split(/[\/,;]/)
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean);
          const nextItem = {
            id: itemId,
            direction: dir,
            mode: mode,
            prompt: prompt.trim(),
            accepted: accepted.length > 0 ? accepted : (accRaw.trim() ? [accRaw.trim()] : []),
            grading_note: note.trim(),
            explanation: exp.trim()
          };
          if (Number(prevItem.points) > 0) nextItem.points = Number(prevItem.points);
          if (Array.isArray(prevItem.required_keywords) && prevItem.required_keywords.length > 0) {
            nextItem.required_keywords = prevItem.required_keywords.slice();
          }
          items.push(nextItem);
        });
        sec.data = { items: items };
      } else if (sec.type === 'listening_mc') {
        const prevData = sec.data || {};
        const modeEl = card.querySelector('[data-ls-mode]');
        const listeningMode =
          (modeEl ? modeEl.value : prevData.listening_mode) === 'per_question'
            ? 'per_question'
            : 'shared';
        const ctxLabel = (card.querySelector('[data-ls-label]') || {}).value || '';
        const ctxTitle = (card.querySelector('[data-ls-title]') || {}).value || '';
        const ctxSub = (card.querySelector('[data-ls-subtitle]') || {}).value || '';

        function readListeningAudioDomFields(scopeEl, targetKey, fallbackObj, defaultDuration) {
          const prev = fallbackObj || {};
          const labelEl = scopeEl.querySelector('[data-ls-audio-label="' + targetKey + '"]');
          const urlEl = scopeEl.querySelector('[data-ls-audio-url="' + targetKey + '"]');
          return {
            audio_label: labelEl ? labelEl.value.trim() : String(prev.audio_label || '').trim(),
            audio_url: urlEl ? urlEl.value.trim() : String(prev.audio_url || '').trim(),
            audio_duration: prev.audio_duration || defaultDuration || '00:45'
          };
        }

        const prevItemsById = {};
        (prevData.items || []).forEach(function (it) {
          if (it && it.id) prevItemsById[it.id] = it;
        });

        const secAudio = readListeningAudioDomFields(card, sec.section_id, prevData, '00:45');

        const items = [];
        card.querySelectorAll('[data-ls-qcard]').forEach(function (qCard, qIdx) {
          const itemId = qCard.getAttribute('data-ls-qcard') || ('LS_' + (qIdx + 1));
          const prompt = (qCard.querySelector('[data-ls-prompt]') || {}).value || '';
          const exp = (qCard.querySelector('[data-ls-exp]') || {}).value || '';
          const prevItem = prevItemsById[itemId] || {};
          const itemAudio = readListeningAudioDomFields(
            qCard,
            sec.section_id + ':' + itemId,
            prevItem,
            '00:25'
          );

          const options = [];
          qCard.querySelectorAll('[data-ls-opt]').forEach(function (optInp) {
            options.push(optInp.value.trim());
          });

          let correctIdx = 0;
          const checkedRadio = qCard.querySelector('input[type="radio"]:checked');
          if (checkedRadio) {
            correctIdx = parseInt(checkedRadio.value, 10) || 0;
          }
          const normLs = normalizeCollectedOptions(options, correctIdx);

          items.push({
            id: itemId,
            prompt: prompt.trim(),
            audio_label: itemAudio.audio_label,
            audio_url: itemAudio.audio_url,
            audio_duration: itemAudio.audio_duration,
            options: normLs.options,
            correctIndex: normLs.correctIndex,
            explanation: exp.trim()
          });
        });

        const lsImgEl = card.querySelector('[data-sec-img-url]');
        const lsYtEl = card.querySelector('[data-sec-yt-url]');
        const lsScriptEl = card.querySelector('[data-ls-script]');
        const resolvedLsImg = lsImgEl ? lsImgEl.value.trim() : String(prevData.image_url || '');
        const rawLsYt = lsYtEl ? lsYtEl.value.trim() : String(prevData.youtube_id || prevData.youtube_url || '');
        const resolvedLsYtId = window.StudySnapGoogleForm ? window.StudySnapGoogleForm.extractYouTubeId(rawLsYt) : '';
        const resolvedLsScript = lsScriptEl ? lsScriptEl.value.trim() : String(prevData.listening_script || '').trim();

        sec.data = {
          listening_mode: listeningMode,
          context_label: ctxLabel.trim(),
          context_title: ctxTitle.trim(),
          context_subtitle: ctxSub.trim(),
          audio_label: secAudio.audio_label,
          audio_url: secAudio.audio_url,
          audio_duration: secAudio.audio_duration,
          items: items
        };
        if (resolvedLsScript) sec.data.listening_script = resolvedLsScript;
        if (resolvedLsImg) sec.data.image_url = resolvedLsImg;
        if (resolvedLsYtId) {
          sec.data.youtube_id = resolvedLsYtId;
          sec.data.youtube_url = 'https://www.youtube.com/watch?v=' + resolvedLsYtId;
        }
      } else if (sec.type === 'short_answer') {
        const prevData = sec.data || {};
        const customTitleEl = card.querySelector('[data-sa-sec-title]');
        const customDescEl = card.querySelector('[data-sa-sec-desc]');
        if (customTitleEl && customTitleEl.value.trim()) {
          sec.title = customTitleEl.value.trim();
          if (titleEl) titleEl.value = sec.title;
        }
        if (customDescEl) {
          sec.description = customDescEl.value.trim();
          if (descEl) descEl.value = sec.description;
        }

        const passageEl = card.querySelector('[data-sa-passage]');
        const passageVal = passageEl ? passageEl.value.trim() : String(prevData.passage || '').trim();
        const imgUrlEl = card.querySelector('[data-sec-img-url]');
        const ytUrlEl = card.querySelector('[data-sec-yt-url]');
        const imgVal = imgUrlEl ? imgUrlEl.value.trim() : String(prevData.image_url || '');
        const rawYt = ytUrlEl ? ytUrlEl.value.trim() : String(prevData.youtube_id || prevData.youtube_url || '');
        const ytId = window.StudySnapGoogleForm ? window.StudySnapGoogleForm.extractYouTubeId(rawYt) : '';

        const prevItemsById = {};
        (prevData.items || []).forEach(function (it) {
          if (it && it.id) prevItemsById[it.id] = it;
        });

        const items = [];
        card.querySelectorAll('[data-sa-qcard]').forEach(function (qCard, qIdx) {
          const itemId = qCard.getAttribute('data-sa-qcard') || ('SA_' + (qIdx + 1));
          const prevItem = prevItemsById[itemId] || {};
          const prompt = (qCard.querySelector('[data-sa-prompt]') || {}).value || '';
          const hint = (qCard.querySelector('[data-sa-hint]') || {}).value || '';
          const accRaw = (qCard.querySelector('[data-sa-acc]') || {}).value || '';
          const exp = (qCard.querySelector('[data-sa-exp]') || {}).value || '';
          const accepted = accRaw
            .split(/[\/;]/)
            .map(function (s) { return s.trim(); })
            .filter(Boolean);
          const nextItem = {
            id: itemId,
            prompt: prompt.trim(),
            hint: hint.trim(),
            mode: accepted.length > 0 ? 'exact' : 'manual',
            accepted: accepted,
            grading_note: String(prevItem.grading_note || ''),
            explanation: exp.trim()
          };
          if (Number(prevItem.points) > 0) nextItem.points = Number(prevItem.points);
          if (prevItem.multiline) nextItem.multiline = true;
          if (Number(prevItem.rows) > 0) nextItem.rows = Number(prevItem.rows);
          items.push(nextItem);
        });

        sec.data = {
          image_url: imgVal,
          youtube_id: ytId,
          youtube_url: ytId ? ('https://www.youtube.com/watch?v=' + ytId) : '',
          audio_label: String(prevData.audio_label || ''),
          audio_url: String(prevData.audio_url || ''),
          audio_duration: String(prevData.audio_duration || '00:45'),
          items: items
        };
        if (passageVal) sec.data.passage = passageVal;
      }
    });

    let totalScore = 0;
    (ex.sections || []).forEach(function (s) {
      totalScore += Number(s.max_score || 0);
    });
    ex.total_score = totalScore;
    if (
      totalScore > 0 &&
      window.StudySnapStore &&
      typeof window.StudySnapStore.getEffectivePracticeThresholds === 'function'
    ) {
      ex.thresholds = window.StudySnapStore.getEffectivePracticeThresholds(ex.thresholds, totalScore);
    }
  }

  function getExerciseDeliveries(exerciseId) {
    const all = (state.assignments || []).filter(function (a) {
      return a.require_media === 'practice' && a.exercise_id === exerciseId;
    });
    const active = all.filter(function (a) {
      return String(a.class_name || '').trim().toLowerCase() !== 'unassigned';
    });
    return { all: all, active: active };
  }

  async function revokePracticeDelivery(assignmentId, triggerBtn, onDone) {
    const asg = (state.assignments || []).find(function (a) { return a.assignment_id === assignmentId; });
    if (!asg) return;
    const clsLabel = asg.class_name === 'all' ? 'Tất cả các lớp' : (asg.class_name || 'lớp học');
    const title = asg.title || 'Bài luyện tập';
    if (!confirm('Bạn có chắc chắn muốn hủy giao đề "' + title + '" khỏi "' + clsLabel + '" không?\n(Nội dung đề và bài học sinh đã làm vẫn được giữ lại.)')) {
      return;
    }

    const res = await runWithLoading(triggerBtn || null, 'Đang hủy giao...', async function () {
      return await window.StudySnapStore.unassignExercises(state, [assignmentId]);
    });
    if (!res || !res.ok) {
      alert((res && res.error) || 'Không thể hủy giao đề lúc này. Vui lòng thử lại.');
      return;
    }

    if (typeof onDone === 'function') onDone();
    renderAll();
    showToast('Đã hủy giao đề khỏi "' + clsLabel + '"!');
  }

  function renderAssignModalActiveDeliveries(ex) {
    const box = document.getElementById('assign-practice-active-box');
    if (!box) return;
    if (!ex) {
      box.style.display = 'none';
      box.innerHTML = '';
      return;
    }
    const active = getExerciseDeliveries(ex.exercise_id).active;
    if (active.length === 0) {
      box.style.display = 'none';
      box.innerHTML = '';
      return;
    }

    box.style.display = 'block';
    box.innerHTML =
      '<div style="font-size:0.8125rem;font-weight:700;color:var(--color-primary-deep);margin-bottom:6px;">Các lớp đang nhận đề này (bấm Hủy giao nếu giao nhầm lớp):</div>' +
      '<div class="assign-active-list">' +
        active.map(function (asg) {
          const clsLabel = asg.class_name === 'all' ? 'Tất cả các lớp' : (asg.class_name || 'Lớp học');
          return (
            '<div class="assign-active-row">' +
              '<div>' +
                '<strong>' + escapeHtml(clsLabel) + '</strong>' +
                (asg.due_date ? ' <span class="tabular-nums" style="font-size:0.8125rem;opacity:0.9;">· Hạn: ' + escapeHtml(asg.due_date) + '</span>' : '') +
              '</div>' +
              '<button type="button" class="btn btn-danger-outline btn-sm" data-modal-unassign-delivery="' + escapeHtml(asg.assignment_id) + '">Hủy giao</button>' +
            '</div>'
          );
        }).join('') +
      '</div>';

    box.querySelectorAll('[data-modal-unassign-delivery]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const asgId = btn.getAttribute('data-modal-unassign-delivery');
        revokePracticeDelivery(asgId, btn, function () {
          renderAssignModalActiveDeliveries(ex);
        });
      });
    });
  }

  function renderPracticeDeliveryBar(ex) {
    const bar = document.getElementById('teacher-practice-delivery-bar');
    if (!bar) return;
    if (!ex) {
      bar.style.display = 'none';
      bar.innerHTML = '';
      return;
    }

    const deliveries = getExerciseDeliveries(ex.exercise_id);
    const active = deliveries.active;
    bar.style.display = 'flex';

    if (active.length === 0) {
      const hintText = deliveries.all.length > 0
        ? 'Đã hủy giao khỏi lớp trước đó. Học sinh hiện chưa thấy đề này.'
        : 'Đề luyện tập này chưa được giao cho lớp nào.';
      bar.innerHTML =
        '<span class="status-badge status-unassigned">Chưa giao lớp nào</span>' +
        '<span style="font-size:0.8125rem;color:var(--color-muted-foreground);flex:1;min-width:min(180px, 100%);">' + hintText + '</span>' +
        '<button type="button" class="btn btn-outline btn-sm" id="btn-delivery-bar-reassign" data-ex-id="' + escapeHtml(ex.exercise_id) + '">Giao bài cho lớp</button>';
      return;
    }

    bar.innerHTML =
      '<span style="font-size:0.8125rem;font-weight:700;color:var(--color-primary-deep);">Đang giao cho:</span>' +
      '<div class="delivery-chip-list">' +
        active.map(function (asg) {
          const clsLabel = asg.class_name === 'all' ? 'Tất cả các lớp' : (asg.class_name || 'Lớp học');
          return (
            '<span class="delivery-chip">' +
              '<span>' + escapeHtml(clsLabel) + (asg.due_date ? ' · ' + escapeHtml(asg.due_date) : '') + '</span>' +
              '<button type="button" class="delivery-chip-revoke" data-unassign-practice-delivery="' + escapeHtml(asg.assignment_id) + '" title="Hủy giao đề khỏi ' + escapeHtml(clsLabel) + '">' +
                '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
                '<span>Hủy giao</span>' +
              '</button>' +
            '</span>'
          );
        }).join('') +
      '</div>' +
      '<button type="button" class="btn btn-outline btn-sm" id="btn-delivery-bar-reassign" data-ex-id="' + escapeHtml(ex.exercise_id) + '" style="margin-left:auto;">Giao thêm lớp</button>';

    bar.querySelectorAll('[data-unassign-practice-delivery]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const asgId = btn.getAttribute('data-unassign-practice-delivery');
        revokePracticeDelivery(asgId, btn);
      });
    });
  }

  function renderTeacherPracticeFilterBar(allSortedExercises, filteredCount) {
    const bar = document.getElementById('teacher-practice-group-bar');
    const classSel = document.getElementById('teacher-practice-class-filter');
    const levelSel = document.getElementById('teacher-practice-level-filter');
    const summaryEl = document.getElementById('teacher-practice-filter-summary');
    const resetBtn = document.getElementById('btn-reset-practice-filters');
    if (!bar) return;

    const totalCount = allSortedExercises.length;
    const configuredLvls = getConfiguredPracticeLevels();
    if (totalCount === 0 && configuredLvls.length === 0) {
      bar.style.display = 'none';
      return;
    }
    bar.style.display = 'flex';

    const classes = getAvailableClasses().slice().sort(function (a, b) {
      return a.localeCompare(b, 'vi', { numeric: true, sensitivity: 'base' });
    });
    const unassignedCount = filterPracticeExercises(allSortedExercises, 'unassigned', 'all').length;

    if (classSel) {
      const validClassVals = new Set(['all', 'unassigned'].concat(classes.map(function (c) { return 'class:' + c; })));
      if (!validClassVals.has(ui.practiceClassFilter)) {
        ui.practiceClassFilter = 'all';
      }

      let classHtml = '<option value="all">Tất cả bài tập (' + totalCount + ' bài)</option>';
      if (unassignedCount > 0 || ui.practiceClassFilter === 'unassigned') {
        classHtml += '<option value="unassigned">Chưa giao lớp nào (' + unassignedCount + ' bài)</option>';
      }
      if (classes.length > 0) {
        const classOpts = classes.map(function (clsName) {
          const cnt = filterPracticeExercises(allSortedExercises, 'class:' + clsName, 'all').length;
          return '<option value="' + escapeHtml('class:' + clsName) + '">' + escapeHtml(clsName + ' (' + cnt + ' bài)') + '</option>';
        }).join('');
        classHtml += '<optgroup label="Theo lớp đang dạy (' + classes.length + ' lớp)">' + classOpts + '</optgroup>';
      }

      classSel.innerHTML = classHtml;
      classSel.value = ui.practiceClassFilter || 'all';
      syncSearchableSelect(classSel);
    }

    if (levelSel) {
      const levelGroupsMap = {};
      const levelGroups = [];
      configuredLvls.forEach(function (cfg) {
        const key = 'level:' + cfg.level_name;
        if (!levelGroupsMap[key]) {
          levelGroupsMap[key] = {
            key: key,
            shortLabel: cfg.level_name,
            order: Number(cfg.sort_order || 100),
            totalCount: 0
          };
          levelGroups.push(levelGroupsMap[key]);
        }
      });
      allSortedExercises.forEach(function (e) {
        const meta = inferPracticeLevelMeta(e);
        if (!levelGroupsMap[meta.key]) {
          levelGroupsMap[meta.key] = { key: meta.key, shortLabel: meta.shortLabel, order: meta.order, totalCount: 0 };
          levelGroups.push(levelGroupsMap[meta.key]);
        }
        levelGroupsMap[meta.key].totalCount += 1;
      });
      levelGroups.sort(function (a, b) { return a.order - b.order; });

      if (ui.practiceLevelFilter !== 'all' && !levelGroupsMap[ui.practiceLevelFilter]) {
        ui.practiceLevelFilter = 'all';
      }

      const classFilteredPool = filterPracticeExercises(allSortedExercises, ui.practiceClassFilter, 'all');
      let levelHtml = '<option value="all">Tất cả trình độ (' + classFilteredPool.length + ')</option>';
      levelGroups.forEach(function (lvl) {
        const countLabel = ui.practiceClassFilter === 'all'
          ? lvl.totalCount + ' bài'
          : filterPracticeExercises(classFilteredPool, 'all', lvl.key).length + '/' + lvl.totalCount + ' bài';
        levelHtml += '<option value="' + escapeHtml(lvl.key) + '">' + escapeHtml(lvl.shortLabel + ' (' + countLabel + ')') + '</option>';
      });

      levelSel.innerHTML = levelHtml;
      levelSel.value = ui.practiceLevelFilter || 'all';
    }

    const isFiltered = ui.practiceClassFilter !== 'all' || ui.practiceLevelFilter !== 'all';
    if (summaryEl) {
      summaryEl.textContent = isFiltered
        ? 'Đang lọc: ' + filteredCount + '/' + totalCount + ' bài'
        : 'Tổng ' + totalCount + ' bài';
      summaryEl.classList.toggle('is-filtered', isFiltered);
    }
    if (resetBtn) {
      resetBtn.hidden = !isFiltered;
    }
  }

  function formatPracticeOptionLabel(ex) {
    const activeDeliveries = getExerciseDeliveries(ex.exercise_id).active;
    let deliveryStatus = 'Chưa giao';
    if (activeDeliveries.length > 0) {
      const hasAll = activeDeliveries.some(function (a) { return String(a.class_name || '').toLowerCase() === 'all'; });
      deliveryStatus = hasAll
        ? 'Tất cả lớp'
        : activeDeliveries.map(function (a) { return a.class_name; }).join(', ');
    }
    return (
      (ex.lesson_tag ? '[' + ex.lesson_tag + '] ' : '') +
      (ex.title || 'Bài luyện tập') +
      ' (' + (ex.total_score || 0) + 'đ) · ' +
      deliveryStatus
    );
  }

  function buildGroupedPracticeSelectHtml(filteredSorted, activeExId, levelFilter) {
    if (!filteredSorted || filteredSorted.length === 0) {
      return '<option value="">Chưa có bài tập phù hợp bộ lọc</option>';
    }

    const groupByDelivery = Boolean(levelFilter && String(levelFilter).indexOf('level:') === 0);
    const groupsMap = {};
    const groups = [];

    filteredSorted.forEach(function (ex) {
      let gKey = '';
      let gLabel = '';
      if (groupByDelivery) {
        const isAssigned = getExerciseDeliveries(ex.exercise_id).active.length > 0;
        gKey = isAssigned ? 'assigned' : 'unassigned';
        gLabel = isAssigned ? 'Đã giao cho lớp' : 'Chưa giao lớp nào';
      } else {
        const meta = inferPracticeLevelMeta(ex);
        gKey = meta.key;
        gLabel = meta.label;
      }
      if (!groupsMap[gKey]) {
        groupsMap[gKey] = { key: gKey, label: gLabel, items: [] };
        groups.push(groupsMap[gKey]);
      }
      groupsMap[gKey].items.push(ex);
    });

    if (groupByDelivery) {
      groups.sort(function (a, b) {
        if (a.key === b.key) return 0;
        return a.key === 'assigned' ? -1 : 1;
      });
    }

    return groups.map(function (grp) {
      const optionsHtml = grp.items.map(function (e) {
        const isSel = e.exercise_id === activeExId ? ' selected' : '';
        return (
          '<option value="' + escapeHtml(e.exercise_id) + '"' + isSel + '>' +
          escapeHtml(formatPracticeOptionLabel(e)) +
          '</option>'
        );
      }).join('');
      return '<optgroup label="' + escapeHtml(grp.label + ' (' + grp.items.length + ' bài)') + '">' + optionsHtml + '</optgroup>';
    }).join('');
  }

  function renderTeacherPracticeTab() {
    renderPracticeLessonTagDatalist();
    const allSorted = sortPracticeExercisesNaturally(state.practiceExercises || []);
    const ex = getActivePracticeExercise();
    const filteredSorted = filterPracticeExercises(allSorted, ui.practiceClassFilter, ui.practiceLevelFilter);
    const isFilteredEmpty = allSorted.length > 0 && filteredSorted.length === 0;
    const listForSelect = (filteredSorted.length > 0 || isFilteredEmpty) ? filteredSorted : allSorted;
    renderTeacherPracticeFilterBar(allSorted, ex ? filteredSorted.length : 0);
    const selectEl = document.getElementById('teacher-practice-select');
    const titleInput = document.getElementById('ex-meta-title');
    const levelInput = document.getElementById('ex-meta-level');
    const tagInput = document.getElementById('ex-meta-tag');
    const threshGoodInput = document.getElementById('ex-meta-thresh-good');
    const threshVeryGoodInput = document.getElementById('ex-meta-thresh-verygood');
    const maxScoreBadge = document.getElementById('teacher-practice-maxscore-badge');
    const stickySummaryBadge = document.getElementById('gform-sticky-summary');
    const subCountPill = document.getElementById('teacher-practice-sub-count-pill');
    const btnEditMeta = document.getElementById('btn-edit-practice-meta');
    const btnSaveMetaInline = document.getElementById('btn-save-practice-meta-inline');

    if (btnEditMeta) btnEditMeta.disabled = !ex;
    if (btnSaveMetaInline) btnSaveMetaInline.disabled = !ex;
    if (titleInput) titleInput.disabled = !ex;
    if (levelInput) levelInput.disabled = !ex;
    if (tagInput) tagInput.disabled = !ex;

    const metaForm = document.getElementById('teacher-exercise-meta-form');

    if (!ex) {
      ui.lastRenderedPracticeExId = null;
      if (metaForm) metaForm.removeAttribute('data-rendered-ex-id');
      if (selectEl) {
        selectEl.innerHTML = isFilteredEmpty
          ? '<option value="">Chưa có bài nào trong trình độ / nhóm đang lọc</option>'
          : '<option value="">Chưa có bài luyện tập nào</option>';
        syncSearchableSelect(selectEl);
      }
      if (titleInput) titleInput.value = '';
      if (levelInput) {
        const activeFilterLvl = (ui.practiceLevelFilter && ui.practiceLevelFilter.indexOf('level:') === 0 && ui.practiceLevelFilter !== 'level:__unassigned__')
          ? ui.practiceLevelFilter.slice(6)
          : '';
        populatePracticeLevelSelectOptions(levelInput, activeFilterLvl);
      }
      if (tagInput) tagInput.value = 'Bài 1';
      if (threshGoodInput) threshGoodInput.value = 25;
      if (threshVeryGoodInput) threshVeryGoodInput.value = 31;
      if (maxScoreBadge) maxScoreBadge.textContent = 'Tổng 0 điểm';
      if (stickySummaryBadge) stickySummaryBadge.textContent = '0 phần • Tổng 0 điểm';
      if (subCountPill) subCountPill.textContent = '0';
      updatePracticeDraftStatusUi(null);
      renderPracticeDeliveryBar(null);

      const listEl = document.getElementById('teacher-builder-sections-list');
      if (listEl) {
        listEl.removeAttribute('data-rendered-ex-id');
        if (isFilteredEmpty) {
          const emptyLvlName = (ui.practiceLevelFilter && ui.practiceLevelFilter.indexOf('level:') === 0 && ui.practiceLevelFilter !== 'level:__unassigned__')
            ? ui.practiceLevelFilter.slice(6)
            : '';
          listEl.innerHTML =
            '<div style="padding:36px 24px;text-align:center;background:var(--white);border:1.5px dashed var(--pink-md);border-radius:var(--radius-xl);margin:16px 0;">' +
            '<p style="margin:0 auto 8px;font-size:1rem;font-weight:700;color:var(--ink);">' +
              escapeHtml(emptyLvlName ? 'Trình độ "' + emptyLvlName + '" hiện chưa có bài tập nào' : 'Chưa có bài tập nào phù hợp bộ lọc') +
            '</p>' +
            '<p style="margin:0 auto 18px;font-size:0.875rem;color:var(--color-muted-foreground);">Bạn có thể tạo bài tập mới ngay cho trình độ này hoặc mở Quản lý trình độ để chuyển các đề hiện có vào đây.</p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">' +
            '<button type="button" class="btn btn-primary" id="btn-empty-new-practice">+ Tạo bài tập mới</button>' +
            '<button type="button" class="btn btn-outline-primary" id="btn-empty-move-into-level">Quản lý trình độ &amp; chuyển đề</button>' +
            '<button type="button" class="btn btn-outline" id="btn-empty-reset-filter">Hiện tất cả bài tập</button>' +
            '</div></div>';

          const btnEmptyNew = document.getElementById('btn-empty-new-practice');
          if (btnEmptyNew) {
            btnEmptyNew.addEventListener('click', function () {
              const createBtn = document.getElementById('btn-create-practice-ex');
              if (createBtn) createBtn.click();
            });
          }
          const btnEmptyMove = document.getElementById('btn-empty-move-into-level');
          if (btnEmptyMove) {
            btnEmptyMove.addEventListener('click', function () {
              const mgrBtn = document.getElementById('btn-manage-practice-levels');
              if (mgrBtn) mgrBtn.click();
            });
          }
          const btnEmptyReset = document.getElementById('btn-empty-reset-filter');
          if (btnEmptyReset) {
            btnEmptyReset.addEventListener('click', function () {
              ui.practiceClassFilter = 'all';
              ui.practiceLevelFilter = 'all';
              renderTeacherPracticeTab();
            });
          }
        } else {
          '<div style="padding:36px 24px;text-align:center;background:var(--white);border:1.5px dashed var(--pink-md);border-radius:var(--radius-xl);margin:16px 0;">' +
          '<div style="display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:16px;background:var(--pink-lt);color:var(--ink);margin-bottom:12px;">' +
          '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>' +
          '</div>' +
          '<p style="margin:0 auto 8px;font-size:1rem;font-weight:700;color:var(--ink);">Chưa có bài luyện tập cuối buổi nào</p>' +
          '<p style="margin:0 auto 18px;font-size:0.875rem;color:var(--color-muted-foreground);">Bạn có thể tạo bài tập mới từ đầu, nhập nhanh từ file Excel, hoặc nạp bộ câu hỏi mẫu chuẩn HSK.</p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">' +
          '<button type="button" class="btn btn-primary" id="btn-empty-new-practice">+ Tạo bài tập mới</button>' +
          '<button type="button" class="btn btn-outline-primary" id="btn-empty-import-pptx">Nhập từ PPTX</button>' +
          '<button type="button" class="btn btn-outline-primary" id="btn-empty-import-gform">Nhập Google Form</button>' +
          '<button type="button" class="btn btn-outline-primary" id="btn-empty-import-practice">Nhập từ Excel</button>' +
          '<button type="button" class="btn btn-ghost" id="btn-empty-fill-template">Nạp bộ câu hỏi mẫu HSK</button>' +
          '</div></div>';

        const btnEmptyNew = document.getElementById('btn-empty-new-practice');
        if (btnEmptyNew) {
          btnEmptyNew.addEventListener('click', async function () {
            const newEx = createFreshPracticeExercise(null, null, false);
            await runWithLoading(btnEmptyNew, 'Đang tạo bài...', async function () {
              await window.StudySnapStore.savePracticeExercise(state, newEx);
            });
            clearPracticeExerciseDirty(newEx.exercise_id);
            switchPracticeSubView('builder');
            renderTeacherPracticeTab();
            showToast('Đã tạo bài luyện tập cuối buổi mới!');
          });
        }
        const btnEmptyImportPptx = document.getElementById('btn-empty-import-pptx');
        if (btnEmptyImportPptx) {
          btnEmptyImportPptx.addEventListener('click', function () {
            const openPptxBtn = document.getElementById('btn-open-import-pptx-modal');
            if (openPptxBtn) openPptxBtn.click();
          });
        }
        const btnEmptyImportGform = document.getElementById('btn-empty-import-gform');
        if (btnEmptyImportGform) {
          btnEmptyImportGform.addEventListener('click', function () {
            const openGfBtn = document.getElementById('btn-open-import-gform-modal');
            if (openGfBtn) openGfBtn.click();
          });
        }
        const btnEmptyImport = document.getElementById('btn-empty-import-practice');
        if (btnEmptyImport) {
          btnEmptyImport.addEventListener('click', function () {
            const openModalBtn = document.getElementById('btn-open-import-practice-modal');
            if (openModalBtn) openModalBtn.click();
          });
        }
        const btnEmptyTpl = document.getElementById('btn-empty-fill-template');
        if (btnEmptyTpl) {
          btnEmptyTpl.addEventListener('click', async function () {
            const tpl = createFreshPracticeExercise(
              'Bài luyện tập cuối buổi — HSK 1: Bài 1',
              'Bài 1',
              true
            );
            await runWithLoading(btnEmptyTpl, 'Đang nạp mẫu...', async function () {
              await window.StudySnapStore.savePracticeExercise(state, tpl);
            });
            clearPracticeExerciseDirty(tpl.exercise_id);
            switchPracticeSubView('builder');
            renderTeacherPracticeTab();
            showToast('Đã nạp bộ câu hỏi mẫu chuẩn HSK!');
          });
          }
        }
      }

      const tbody = document.getElementById('teacher-practice-submissions-tbody');
      if (tbody) {
        tbody.innerHTML =
          '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--color-muted-foreground);">Chưa có bài tập hoặc bài nộp nào.</td></tr>';
      }
      const subCountBadge = document.getElementById('teacher-practice-sub-count');
      if (subCountBadge) subCountBadge.textContent = '0 bài nộp';
      const missingBarText = document.getElementById('practice-single-ex-missing-text');
      if (missingBarText) missingBarText.textContent = 'Chưa có bài luyện tập cuối buổi nào để theo dõi.';

      renderPracticeProgressMatrix();
      switchPracticeSubView(ui.practiceCurrentView || 'builder');
      return;
    }

    if (selectEl) {
      selectEl.innerHTML = buildGroupedPracticeSelectHtml(listForSelect, ex.exercise_id, ui.practiceLevelFilter);
      selectEl.value = ex.exercise_id;
      syncSearchableSelect(selectEl);
    }

    const isSwitchingExercise = ui.lastRenderedPracticeExId !== ex.exercise_id;
    ui.lastRenderedPracticeExId = ex.exercise_id;
    if (isSwitchingExercise) {
      clearTimeout(practiceLocalBackupTimer);
    }
    if (metaForm) {
      metaForm.setAttribute('data-rendered-ex-id', ex.exercise_id);
    }

    // Populate Exercise Meta Form (always refresh on exercise switch even if an input still had focus)
    if (titleInput && (isSwitchingExercise || document.activeElement !== titleInput)) {
      titleInput.value = ex.title || '';
    }
    if (levelInput) {
      const currentLevelVal = String(ex.level_name || '').trim() || (isExplicitPracticeLevelMode() ? '' : inferPracticeLevelMeta(ex).shortLabel);
      populatePracticeLevelSelectOptions(levelInput, currentLevelVal);
    }
    if (tagInput && (isSwitchingExercise || document.activeElement !== tagInput)) {
      tagInput.value = ex.lesson_tag || '';
    }
    if (threshGoodInput) threshGoodInput.value = (ex.thresholds && ex.thresholds.good) || 25;
    if (threshVeryGoodInput) threshVeryGoodInput.value = (ex.thresholds && ex.thresholds.very_good) || 31;
    if (maxScoreBadge) maxScoreBadge.textContent = 'Tổng ' + (ex.total_score || 0) + ' điểm';
    if (stickySummaryBadge) {
      stickySummaryBadge.textContent =
        (ex.sections || []).length + ' phần • Tổng ' + (ex.total_score || 0) + ' điểm';
    }
    updatePracticeDraftStatusUi(ex);

    // Update submissions pill count
    const subs = (state.practiceSubmissions || []).filter(function (s) {
      return s.exercise_id === ex.exercise_id;
    });
    if (subCountPill) subCountPill.textContent = String(subs.length);
    renderPracticeDeliveryBar(ex);

    // Render Google Form interactive builder
    renderBuilderSectionsList(ex);

    // Render Submissions Table & Progress Matrix
    renderTeacherPracticeSubmissions(ex);
    renderPracticeProgressMatrix();

    // Ensure correct subview is displayed
    switchPracticeSubView(ui.practiceCurrentView || 'builder');
  }

  function renderBuilderSectionsList(ex) {
    const listEl = document.getElementById('teacher-builder-sections-list');
    if (!listEl) return;
    listEl.setAttribute('data-rendered-ex-id', ex && ex.exercise_id ? ex.exercise_id : '');

    if (!ex.sections || ex.sections.length === 0) {
      listEl.innerHTML =
        '<div style="padding:32px 20px;text-align:center;background:var(--white);border:1.5px dashed var(--pink-md);border-radius:var(--radius-xl);margin:16px 0;">' +
        '<div style="display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:16px;background:var(--pink-lt);color:var(--ink);margin-bottom:10px;"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg></div>' +
        '<p style="margin:0 auto 8px;font-size:1rem;font-weight:700;color:var(--color-primary-deep);">' +
        'Bài tập này chưa có câu hỏi nào' +
        '</p>' +
        '<p style="margin:0 auto 16px;font-size:0.875rem;color:var(--color-muted-foreground);">' +
        'Hãy bấm vào các nút dạng bài bên trên hoặc bấm nút dưới đây để nạp sẵn bộ câu hỏi mẫu:' +
        '</p>' +
        '<button type="button" class="btn btn-primary" id="btn-quick-fill-template">' +
        '<span>Nạp sẵn câu hỏi mẫu chuẩn HSK</span>' +
        '</button>' +
        '</div>';

      const btnFill = document.getElementById('btn-quick-fill-template');
      if (btnFill) {
        btnFill.addEventListener('click', async function () {
          const tpl = createTemplateExercise(ex.title, ex.lesson_tag);
          ex.sections = tpl.sections;
          ex.total_score = tpl.total_score;
          await runWithLoading(btnFill, 'Đang nạp mẫu...', async function () {
            await window.StudySnapStore.savePracticeExercise(state, ex);
          });
          clearPracticeExerciseDirty(ex.exercise_id);
          renderTeacherPracticeTab();
          showToast('Đã nạp sẵn 5 câu hỏi mẫu vào bài tập!');
        });
      }
      return;
    }

    const typeIcons = {
      matching: 'Nối từ',
      multiple_choice: 'Trắc nghiệm',
      fill_blank_wordbank: 'Điền từ',
      error_correction: 'Sửa câu sai',
      translation: 'Dịch câu',
      listening_mc: 'Nghe hiểu',
      short_answer: 'Trả lời ngắn'
    };

    listEl.innerHTML = ex.sections
      .map(function (sec, idx) {
        const typeLabel = typeIcons[sec.type] || ('Phần ' + (idx + 1));
        const currentScore = sec.max_score || (sec.type === 'matching' ? 10 : 5);

        return (
          '<div class="gform-section-card" data-sec-card="' +
          escapeHtml(sec.section_id) +
          '" data-sec-type="' + escapeHtml(sec.type || 'matching') + '">' +
          '<!-- Header tinh gọn chuẩn Google Forms -->' +
          '<div class="gform-section-card-header">' +
          '<div style="display:flex;align-items:center;gap:12px;">' +
          '<span style="font-weight:800;color:var(--color-primary-deep);font-size:0.9375rem;">' +
          'Phần ' + (sec.section_num || idx + 1) + ': ' + escapeHtml(typeLabel) +
          '</span>' +
          '<div class="gform-section-score-pill">' +
          '<span style="font-size:0.75rem;color:var(--color-muted-foreground);font-weight:600;">Điểm phần này:</span>' +
          '<input type="number" class="tabular-nums" data-sec-score value="' +
          currentScore +
          '" min="1" max="100" style="width:48px;font-size:0.875rem;font-weight:800;border:none;background:transparent;padding:2px;text-align:center;color:var(--ink);">' +
          '<span style="font-size:0.75rem;color:var(--color-muted-foreground);">đ</span>' +
          '</div>' +
          '</div>' +
          '<input type="hidden" data-sec-title value="' + escapeHtml(sec.title || ('Phần ' + (idx + 1) + ': ' + typeLabel)) + '">' +
          '<input type="hidden" data-sec-desc value="' + escapeHtml(sec.description || '') + '">' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
          '<button type="button" class="btn btn-outline btn-sm" data-sec-move-up="' +
          idx +
          '"' +
          (idx === 0 ? ' disabled' : '') +
          ' title="Di chuyển lên trên">↑ Lên</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-sec-move-down="' +
          idx +
          '"' +
          (idx === ex.sections.length - 1 ? ' disabled' : '') +
          ' title="Di chuyển xuống dưới">↓ Xuống</button>' +
          '<button type="button" class="btn-danger-outline" data-sec-delete="' +
          escapeHtml(sec.section_id) +
          '" title="Xóa phần này khỏi bài tập">✕ Xóa</button>' +
          '</div>' +
          '</div>' +
          '<div class="gform-section-card-body">' +
          (function () {
            try {
              return renderTypeSpecificEditorHtml(sec, ex);
            } catch (secErr) {
              if (typeof console !== 'undefined' && console.error) {
                console.error('renderTypeSpecificEditorHtml error:', sec && sec.section_id, secErr);
              }
              return '<div style="padding:12px;border-radius:var(--radius-md);background:var(--color-destructive-bg);border:1px solid var(--color-destructive-border);color:var(--color-destructive-text);font-size:0.875rem;">Không thể hiển thị phần câu hỏi này (' + escapeHtml((sec && sec.section_id) || '') + '). Vui lòng kiểm tra lại dữ liệu phần này.</div>';
            }
          })() +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    bindBuilderInteractiveEvents(ex);
  }

  function renderBuilderSectionMediaHtml(sec, alwaysShowControls) {
    const d = (sec && sec.data) || {};
    const rawImg = String(d.image_url || '').trim();
    const rawYt = String(d.youtube_url || d.youtube_id || '').trim();
    const ytId = window.StudySnapGoogleForm ? window.StudySnapGoogleForm.extractYouTubeId(rawYt) : '';
    const hasMedia = Boolean(rawImg || ytId);
    if (!alwaysShowControls && !hasMedia) return '';

    const displayImg = rawImg && window.StudySnapStore && typeof window.StudySnapStore.resolveMediaDisplayUrl === 'function'
      ? window.StudySnapStore.resolveMediaDisplayUrl(rawImg, 'image/jpeg')
      : rawImg;

    return (
      '<div class="listening-builder-media-box" style="margin-bottom:14px;">' +
        '<div class="form-row-2">' +
          '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Ảnh minh họa đầu phần (tùy chọn — hỗ trợ tải ảnh hoặc link):</label>' +
            '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
              '<input type="text" class="form-control" style="flex:1 1 180px;" data-sec-img-url value="' + escapeHtml(rawImg) + '" placeholder="Tự điền khi tải ảnh hoặc nhập URL ảnh...">' +
              '<label class="btn btn-outline btn-sm" style="cursor:pointer;">' +
                '<input type="file" accept="image/*" class="file-input-hidden" data-sec-img-upload="' + escapeHtml(sec.section_id) + '">' +
                '<span>Tải ảnh</span>' +
              '</label>' +
              (rawImg ? '<button type="button" class="btn-danger-outline" data-sec-img-clear="' + escapeHtml(sec.section_id) + '">Xóa ảnh</button>' : '') +
            '</div>' +
          '</div>' +
          '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Link Video YouTube bài nghe (tùy chọn):</label>' +
            '<input type="text" class="form-control" data-sec-yt-url value="' + escapeHtml(rawYt) + '" placeholder="Ví dụ: https://www.youtube.com/watch?v=...">' +
          '</div>' +
        '</div>' +
        (displayImg
          ? '<div class="practice-prompt-image-box" style="margin-top:10px;"><img src="' + escapeHtml(displayImg) + '" alt="Xem trước ảnh phần ' + escapeHtml(sec.section_num || '') + '" style="max-height:220px;"></div>'
          : '') +
        (ytId
          ? '<div style="margin-top:8px;font-size:0.8125rem;color:var(--color-primary-deep);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
              '<span>Đã gắn video YouTube ID: <code>' + escapeHtml(ytId) + '</code></span>' +
              '<a href="https://www.youtube.com/watch?v=' + escapeHtml(ytId) + '" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Mở thử YouTube</a>' +
            '</div>'
          : '') +
      '</div>'
    );
  }

  function renderTypeSpecificEditorHtml(sec, ex) {
    const ownerEx = ex || getActivePracticeExercise();
    if (sec.type === 'matching') {
      const leftItems = (sec.data && sec.data.left) || [];
      const rightItems = (sec.data && sec.data.right) || [];
      const answer = (sec.data && sec.data.answer) || {};
      const rightMap = {};
      rightItems.forEach(function (r) {
        rightMap[r.id] = r.text;
      });

      const rowsHtml = leftItems
        .map(function (l, idx) {
          const pairedRightText = rightMap[answer[String(l.id)]] || '';
          return (
            '<tr data-match-row="' +
            l.id +
            '">' +
            '<td class="tabular-nums" style="font-weight:700;width:40px;text-align:center;">' +
            (idx + 1) +
            '</td>' +
            '<td><input type="text" class="form-control" data-pair-hanzi="' +
            l.id +
            '" value="' +
            escapeHtml(l.hanzi) +
            '" placeholder="Ví dụ: 你好"></td>' +
            '<td><input type="text" class="form-control" data-pair-pinyin="' +
            l.id +
            '" value="' +
            escapeHtml(l.pinyin) +
            '" placeholder="Ví dụ: nǐ hǎo"></td>' +
            '<td><input type="text" class="form-control" data-pair-meaning="' +
            l.id +
            '" value="' +
            escapeHtml(pairedRightText) +
            '" placeholder="Ví dụ: Xin chào"></td>' +
            '<td style="width:50px;text-align:center;"><button type="button" class="btn-danger-outline" data-delete-matching-row="' +
            sec.section_id +
            ':' +
            l.id +
            '" title="Xóa cặp này">✕</button></td>' +
            '</tr>'
          );
        })
        .join('');

      return (
        '<div>' +
        '<div class="gform-table-wrap">' +
        '<table class="gform-matching-table">' +
        '<thead>' +
        '<tr>' +
        '<th style="width:40px;text-align:center;">STT</th>' +
        '<th>Chữ Hán (Cột A)</th>' +
        '<th>Phiên âm Pinyin</th>' +
        '<th>Nghĩa Tiếng Việt (Cột B)</th>' +
        '<th style="width:50px;text-align:center;">Xóa</th>' +
        '</tr>' +
        '</thead>' +
        '<tbody>' +
        rowsHtml +
        '</tbody>' +
        '</table>' +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-add-matching-row="' +
        escapeHtml(sec.section_id) +
        '" style="margin-top:8px;">' +
        '<span>+ Thêm cặp từ nối mới</span>' +
        '</button>' +
        '</div>'
      );
    } else if (sec.type === 'multiple_choice') {
      const items = (sec.data && sec.data.items) || [];
      const mcMediaHtml = renderBuilderSectionMediaHtml(sec, false);
      const questionsHtml = items
        .map(function (item, idx) {
          const opts = item.options || ['', '', '', ''];
          const optLetters = ['A', 'B', 'C', 'D'];
          const optionsHtml = optLetters
            .map(function (letter, optIdx) {
              const rawOpt = opts[optIdx] || '';
              const isGeneric = /^Đáp án [ABCD](\s*\(Đúng\))?$/i.test(rawOpt.trim());
              const val = isGeneric ? '' : rawOpt;
              const isChecked = Number(item.correctIndex) === optIdx;
              return (
                '<div class="gform-option-row">' +
                '<label class="gform-option-radio-wrap" title="Tích chọn để đặt làm đáp án đúng">' +
                '<input type="radio" name="mc_correct_' +
                sec.section_id +
                '_' +
                item.id +
                '" value="' +
                optIdx +
                '"' +
                (isChecked ? ' checked' : '') +
                ' data-mc-radio="' +
                sec.section_id +
                ':' +
                item.id +
                ':' +
                optIdx +
                '">' +
                '<span class="gform-opt-label">' +
                '<strong class="gform-opt-letter">' +
                letter +
                '</strong>' +
                '<span class="gform-opt-badge">(Đáp án đúng)</span>' +
                '</span>' +
                '</label>' +
                '<input type="text" class="form-control" data-mc-opt="' +
                sec.section_id +
                ':' +
                item.id +
                ':' +
                optIdx +
                '" value="' +
                escapeHtml(val) +
                '" placeholder="Nhập đáp án ' +
                letter +
                '...">' +
                '</div>'
              );
            })
            .join('');

          const isGenericPrompt = /^(Điền câu hỏi|Câu hỏi trắc nghiệm)/i.test((item.prompt || '').trim());
          const promptVal = isGenericPrompt ? '' : (item.prompt || '');
          const isGenericExp = /^(Giải thích lý do|Lời giải thích)/i.test((item.explanation || '').trim());
          const expVal = isGenericExp ? '' : (item.explanation || '');

          return (
            '<div class="gform-question-card" data-mc-qcard="' +
            item.id +
            '">' +
            '<div class="gform-question-header">' +
            '<strong style="color:var(--color-primary-deep);">Câu trắc nghiệm ' +
            (idx + 1) +
            '</strong>' +
            '<button type="button" class="btn-danger-outline" data-delete-mc-q="' +
            sec.section_id +
            ':' +
            item.id +
            '">' +
            '✕ Xóa câu này' +
            '</button>' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Đề bài / Câu hỏi tiếng Trung:</label>' +
            '<textarea class="form-control" data-mc-prompt="' +
            sec.section_id +
            ':' +
            item.id +
            '" rows="2" placeholder="Ví dụ: Khi hai âm tiết mang thanh 3 đi liền nhau như 你好 (nǐ hǎo), quy tắc biến điệu phát âm chuẩn là gì?">' +
            escapeHtml(promptVal) +
            '</textarea>' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Từ phát âm tiếng Trung (Tùy chọn — nếu nhập, học sinh sẽ có nút bấm nghe giọng đọc):</label>' +
            '<input type="text" class="form-control" data-mc-speak="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml(item.speakWord || '') +
            '" placeholder="Ví dụ: 你好 (tùy chọn để học sinh nghe phát âm)">' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:8px;">' +
            '<label class="form-label" style="font-size:0.8125rem;margin-bottom:0;">4 Lựa chọn đáp án (Tích chọn nút tròn trước chữ cái để đặt làm đáp án đúng):</label>' +
            optionsHtml +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Lời giải thích chi tiết (Hiển thị sau khi học sinh nộp bài):</label>' +
            '<input type="text" class="form-control" data-mc-exp="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml(expVal) +
            '" placeholder="Ví dụ: Quy tắc biến điệu hai thanh 3: âm tiết thứ nhất biến âm thành thanh 2 (ní hǎo)...">' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      const mcPassageVal = (sec.data && sec.data.passage) ? String(sec.data.passage) : '';
      const mcPassageHtml =
        '<details class="listening-script-box"' + (mcPassageVal ? ' open' : '') + ' style="margin-bottom:12px;">' +
          '<summary style="cursor:pointer;font-weight:700;font-size:0.8125rem;color:var(--color-primary-deep);">Đoạn văn đọc hiểu (Tùy chọn cho nhóm câu trắc nghiệm Đúng/Sai hoặc Đọc hiểu)</summary>' +
          '<textarea class="form-control" rows="4" data-mc-passage style="margin-top:8px;" placeholder="Dán đoạn văn đọc hiểu nếu các câu trắc nghiệm bên dưới cùng dựa trên một đoạn văn...">' +
            escapeHtml(mcPassageVal) +
          '</textarea>' +
        '</details>';

      return (
        '<div>' +
        mcPassageHtml +
        mcMediaHtml +
        '<div style="display:flex;flex-direction:column;gap:12px;margin-bottom:12px;">' +
        questionsHtml +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-add-mc-q="' +
        escapeHtml(sec.section_id) +
        '">' +
        '<span>+ Thêm câu trắc nghiệm mới</span>' +
        '</button>' +
        '</div>'
      );
    } else if (sec.type === 'fill_blank_wordbank') {
      const wordbank = (sec.data && sec.data.wordbank) || [];
      const items = (sec.data && sec.data.items) || [];
      const hasSuspiciousWb = wordbank.some(function (w) {
        return /(?:_{2,}|＿{2,}|-{3,}|—{2,}|（[\s\u3000]*）)/.test(String(w || ''));
      });

      const questionsHtml = items
        .map(function (item, idx) {
          const rawItemText = String(item.text || '').trim();
          const hasBlankToken = /(?:_{2,}|＿{2,}|-{3,}|—{2,}|（[\s\u3000]*）|\(\s*\))/.test(rawItemText);
          return (
            '<div class="gform-question-card" data-fb-qcard="' +
            item.id +
            '">' +
            '<div class="gform-question-header">' +
            '<strong style="color:var(--color-primary-deep);">Câu điền từ ' +
            (idx + 1) +
            '</strong>' +
            '<button type="button" class="btn-danger-outline" data-delete-fb-q="' +
            sec.section_id +
            ':' +
            item.id +
            '">' +
            '✕ Xóa câu này' +
            '</button>' +
            '</div>' +
            '<div class="form-row-2">' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Câu có chỗ trống (Dùng 4 dấu gạch dưới "____"):</label>' +
            '<input type="text" class="form-control" data-fb-text="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml(item.text || '') +
            '" placeholder="Ví dụ: 李老师，____好！">' +
            (!hasBlankToken
              ? '<div style="font-size:0.75rem;color:var(--color-destructive);font-weight:700;margin-top:4px;">Câu này chưa có ký hiệu chỗ trống "____" để học sinh bấm điền từ.</div>'
              : '') +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Từ cần điền (Đáp án đúng, phải nằm trong ngân hàng từ):</label>' +
            '<input type="text" class="form-control" data-fb-ans="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml(item.answer || '') +
            '" placeholder="Ví dụ: 您">' +
            '</div>' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Gợi ý nghĩa tiếng Việt cho học sinh:</label>' +
            '<input type="text" class="form-control" data-fb-hint="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml((item.hint || '').trim() === 'Gợi ý nghĩa tiếng Việt...' ? '' : (item.hint || '')) +
            '" placeholder="Ví dụ: Chào cô Lý ạ! (kính trọng)">' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      return (
        '<div>' +
        '<div style="margin-bottom:14px;padding:0 0 14px;border-bottom:1.5px solid var(--soft);">' +
        '<label class="form-label" style="font-size:0.8125rem;font-weight:700;">Ngân hàng từ vựng chung cho phần này (Các từ cách nhau bởi dấu phẩy):</label>' +
        '<input type="text" class="form-control" data-fb-wordbank="' +
        sec.section_id +
        '" value="' +
        escapeHtml(wordbank.join(', ')) +
        '" placeholder="Ví dụ: 您, 好, 们, 对不起, 没关系, 谢谢, 再见">' +
        '<div style="font-size:0.75rem;color:var(--color-muted-foreground);margin-top:4px;">Các từ này sẽ hiện thành các thẻ từ (chips) ở trên cùng để học sinh bấm chọn điền vào chỗ trống.</div>' +
        (hasSuspiciousWb
          ? '<div style="font-size:0.75rem;color:var(--color-destructive);font-weight:700;margin-top:4px;">Phát hiện mục trong Ngân hàng từ có chứa chỗ trống "____" (dễ do nhầm cả câu hỏi vào đây) — cô nên xóa câu đó khỏi ô này và giữ nguyên các từ đơn lẻ.</div>'
          : '') +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:12px;margin-bottom:12px;">' +
        questionsHtml +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-add-fb-q="' +
        escapeHtml(sec.section_id) +
        '">' +
        '<span>+ Thêm câu điền từ mới</span>' +
        '</button>' +
        '</div>'
      );
    } else if (sec.type === 'error_correction') {
      const items = (sec.data && sec.data.items) || [];
      const questionsHtml = items
        .map(function (item, idx) {
          const acceptedStr = Array.isArray(item.accepted) ? item.accepted.join(' / ') : item.accepted || '';
          return (
            '<div class="gform-question-card" data-err-qcard="' +
            item.id +
            '">' +
            '<div class="gform-question-header">' +
            '<strong style="color:var(--color-primary-deep);">Câu sửa sai ' +
            (idx + 1) +
            '</strong>' +
            '<button type="button" class="btn-danger-outline" data-delete-err-q="' +
            sec.section_id +
            ':' +
            item.id +
            '">' +
            '✕ Xóa câu này' +
            '</button>' +
            '</div>' +
            '<div class="form-row-2">' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;color:var(--color-destructive);font-weight:700;">Câu sai đề bài đưa ra:</label>' +
            '<input type="text" class="form-control" data-err-wrong="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml(item.wrong || '') +
            '" placeholder="Ví dụ: 大家们好！">' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Tình huống giao tiếp thực tế:</label>' +
            '<input type="text" class="form-control" data-err-sit="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml((item.situation || '').trim() === 'Tình huống giao tiếp...' ? '' : (item.situation || '')) +
            '" placeholder="Ví dụ: Chào mọi người trong lớp học">' +
            '</div>' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;color:var(--color-primary-deep);font-weight:700;">Các câu đúng chấp nhận (Nếu có nhiều cách nói đúng, ngăn cách bởi dấu /):</label>' +
            '<input type="text" class="form-control" data-err-acc="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml(acceptedStr) +
            '" placeholder="Ví dụ: 大家好！ / 大家好">' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Giải thích lỗi sai (Hiện sau khi nộp):</label>' +
            '<input type="text" class="form-control" data-err-exp="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml(item.explanation || '') +
            '" placeholder="Ví dụ: Chữ 大家 đã mang nghĩa số nhiều, không thêm 们.">' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      return (
        '<div>' +
        '<div style="display:flex;flex-direction:column;gap:12px;margin-bottom:12px;">' +
        questionsHtml +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-add-err-q="' +
        escapeHtml(sec.section_id) +
        '">' +
        '<span>+ Thêm câu sửa sai mới</span>' +
        '</button>' +
        '</div>'
      );
    } else if (sec.type === 'translation') {
      const items = (sec.data && sec.data.items) || [];
      const questionsHtml = items
        .map(function (item, idx) {
          const acceptedStr = Array.isArray(item.accepted) ? item.accepted.join(' / ') : item.accepted || '';
          const isViToZh = item.direction === 'vi->zh';
          const isManual = item.mode === 'manual';

          return (
            '<div class="gform-question-card" data-tr-qcard="' +
            item.id +
            '">' +
            '<div class="gform-question-header">' +
            '<strong style="color:var(--color-primary-deep);">Câu dịch ' +
            (idx + 1) +
            '</strong>' +
            '<button type="button" class="btn-danger-outline" data-delete-tr-q="' +
            sec.section_id +
            ':' +
            item.id +
            '">' +
            '✕ Xóa câu này' +
            '</button>' +
            '</div>' +
            '<div class="form-row-2">' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Hướng dịch:</label>' +
            '<select class="form-control" data-tr-dir="' +
            sec.section_id +
            ':' +
            item.id +
            '">' +
            '<option value="vi->zh"' +
            (isViToZh ? ' selected' : '') +
            '>Việt &rarr; Trung (vi&rarr;zh)</option>' +
            '<option value="zh->vi"' +
            (!isViToZh ? ' selected' : '') +
            '>Trung &rarr; Việt (zh&rarr;vi)</option>' +
            '</select>' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Chế độ chấm điểm:</label>' +
            '<select class="form-control" data-tr-mode="' +
            sec.section_id +
            ':' +
            item.id +
            '">' +
            '<option value="exact"' +
            (!isManual ? ' selected' : '') +
            '>Tự động chấm (so khớp đáp án đúng)</option>' +
            '<option value="manual"' +
            (isManual ? ' selected' : '') +
            '>Giáo viên chấm thủ công</option>' +
            '</select>' +
            '</div>' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Câu cần dịch:</label>' +
            '<input type="text" class="form-control" data-tr-prompt="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml(item.prompt) +
            '" placeholder="Ví dụ: Xin chào các bạn! hoặc 认识你，我也很高兴。">' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Đáp án mẫu chấp nhận (Nếu chấm tự động, ngăn cách bởi /):</label>' +
            '<input type="text" class="form-control" data-tr-acc="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml(acceptedStr) +
            '" placeholder="Ví dụ: 你们好！ / 大家好！">' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Gợi ý chấm cho cô (Chỉ hiện trong khung chấm của giáo viên):</label>' +
            '<input type="text" class="form-control" data-tr-note="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml(item.grading_note || '') +
            '" placeholder="Ví dụ: Dịch đúng nghĩa: Làm quen bạn tôi cũng rất vui...">' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Giải thích từ vựng / ngữ pháp (Hiện sau khi nộp):</label>' +
            '<input type="text" class="form-control" data-tr-exp="' +
            sec.section_id +
            ':' +
            item.id +
            '" value="' +
            escapeHtml(item.explanation || '') +
            '" placeholder="Ví dụ: 认识 (quen biết), 也 (cũng)...">' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      return (
        '<div>' +
        '<div style="display:flex;flex-direction:column;gap:12px;margin-bottom:12px;">' +
        questionsHtml +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-add-tr-q="' +
        escapeHtml(sec.section_id) +
        '">' +
        '<span>+ Thêm câu dịch mới</span>' +
        '</button>' +
        '</div>'
      );
    } else if (sec.type === 'listening_mc') {
      const data = sec.data || {};
      const listeningMode = data.listening_mode === 'per_question' ? 'per_question' : 'shared';
      const items = data.items || [];
      const optLetters = ['A', 'B', 'C', 'D'];

      function renderListeningAudioEditorHtml(opts) {
        const targetKey = opts.targetKey;
        const exId = opts.exerciseId || '';
        const aLabel = (opts.audioLabel || '').trim();
        const aUrl = (opts.audioUrl || '').trim();
        const hasPreview = Boolean(aUrl && aUrl.indexOf('demo:') !== 0);
        const previewHtml = hasPreview && window.StudySnapAudio
          ? '<div class="listening-audio-strip">' +
              window.StudySnapAudio.renderVoicePlayer({
                id: opts.playerId,
                url: aUrl,
                duration: opts.duration || '00:35',
                label: aLabel || opts.defaultLabel || 'Nghe thử file âm thanh',
                fallbackText: '',
                requireRealAudio: true,
                lang: 'zh-CN',
                variant: 'teacher',
                showSpeedToggle: true
              }) +
            '</div>'
          : '<div style="font-size:0.8125rem;color:var(--muted);">Chưa có file âm thanh — bấm <strong>Tải file Audio</strong> (.mp3/.m4a/.wav...), <strong>Ghi âm trực tiếp</strong> hoặc dán đường dẫn audio vào ô bên dưới.</div>';

        const backupClips = window.StudySnapPracticeAudioBackup
          ? window.StudySnapPracticeAudioBackup.listCached()
              .filter(function (c) {
                if (!c || !c.dataUrl) return false;
                if (exId && c.exerciseId === exId) {
                  return c.targetKey === targetKey || c.status === 'backup_only' || c.status === 'pending_upload';
                }
                return false;
              })
              .sort(function (a, b) {
                const aMatch = a.targetKey === targetKey ? 1 : 0;
                const bMatch = b.targetKey === targetKey ? 1 : 0;
                if (aMatch !== bMatch) return bMatch - aMatch;
                return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
              })
              .slice(0, 12)
          : [];
        const hasPendingBackup = backupClips.some(function (c) { return c.status === 'backup_only' || c.status === 'pending_upload'; });
        const backupDrawerHtml = backupClips.length > 0
          ? '<details class="listening-backup-box"' + (hasPendingBackup ? ' open' : '') + '>' +
              '<summary>Bản thu dự phòng trên máy (' + backupClips.length + (hasPendingBackup ? ' · Có bản chưa lên máy chủ' : '') + ')</summary>' +
              '<div class="listening-backup-list">' +
                backupClips.map(function (c) {
                  const statusTxt = c.status === 'uploaded'
                    ? 'Đã lên Drive'
                    : 'Giữ tạm trên máy';
                  const statusClass = c.status === 'uploaded' ? 'status-graded' : 'status-missing';
                  return '<div class="listening-backup-row">' +
                    '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
                      '<strong>' + escapeHtml(c.label || 'Bản ghi âm') + '</strong>' +
                      '<span class="tabular-nums" style="color:var(--color-muted-foreground);">' + escapeHtml(c.duration || '00:30') + ' · ' + escapeHtml(c.createdLabel || '') + '</span>' +
                      '<span class="status-badge ' + statusClass + '" style="font-size:0.75rem;">' + statusTxt + '</span>' +
                    '</div>' +
                    '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
                      '<button type="button" class="btn btn-outline btn-sm" data-pa-play="' + escapeHtml(c.id) + '">Nghe thử</button>' +
                      '<button type="button" class="btn btn-secondary btn-sm" data-pa-restore="' + escapeHtml(c.id) + '|' + escapeHtml(exId) + '|' + escapeHtml(targetKey) + '">Khôi phục vào ô này</button>' +
                      '<button type="button" class="btn-danger-outline btn-sm" data-pa-delete="' + escapeHtml(c.id) + '">Xóa</button>' +
                    '</div>' +
                  '</div>';
                }).join('') +
              '</div>' +
            '</details>'
          : '';

        const urlAndLabelRowHtml = opts.includeLabelField
          ? '<div class="form-row-2">' +
              '<div>' +
                '<label class="form-label" style="font-size:0.8125rem;">Nhãn loa (ví dụ: ' + escapeHtml(opts.labelPlaceholder || 'Câu 1') + '):</label>' +
                '<input type="text" class="form-control" data-ls-audio-label="' + escapeHtml(targetKey) + '" value="' + escapeHtml(aLabel) + '" placeholder="' + escapeHtml(opts.labelPlaceholder || 'Ví dụ: Câu 1') + '">' +
              '</div>' +
              '<div>' +
                '<label class="form-label" style="font-size:0.8125rem;">Link file Audio (hoặc tự động điền khi tải file/ghi âm):</label>' +
                '<input type="text" class="form-control" data-ls-audio-url="' + escapeHtml(targetKey) + '" value="' + escapeHtml(aUrl) + '" placeholder="Dán đường dẫn audio hoặc bấm Tải file / Ghi âm">' +
              '</div>' +
            '</div>'
          : '<div>' +
              '<label class="form-label" style="font-size:0.8125rem;">Link file Audio (hoặc tự động điền khi tải file/ghi âm):</label>' +
              '<input type="text" class="form-control" data-ls-audio-url="' + escapeHtml(targetKey) + '" value="' + escapeHtml(aUrl) + '" placeholder="Dán đường dẫn file audio hoặc bấm Tải file / Ghi âm ở trên">' +
            '</div>';

        return (
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding-top:4px;">' +
            '<label class="btn btn-outline btn-sm" style="cursor:pointer;">' +
              '<input type="file" accept="audio/*,audio/mp4,audio/x-m4a,.m4a,.mp3,.wav,.aac,.ogg,.webm,.flac,.m4b,.3gp" class="file-input-hidden" data-ls-audio-upload="' + escapeHtml(targetKey) + '">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>' +
              '<span>Tải file Audio (.mp3/.m4a/.wav)</span>' +
            '</label>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-ls-audio-rec="' + escapeHtml(targetKey) + '">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line></svg>' +
              '<span>Ghi âm trực tiếp</span>' +
            '</button>' +
            (aUrl
              ? '<button type="button" class="btn-danger-outline" data-ls-audio-clear="' + escapeHtml(targetKey) + '">Xóa file audio</button>'
              : '') +
          '</div>' +
          urlAndLabelRowHtml +
          previewHtml +
          backupDrawerHtml
        );
      }

      const sectionAudioEditorHtml = listeningMode === 'shared'
        ? '<div class="form-row-2">' +
            '<div>' +
              '<label class="form-label" style="font-size:0.8125rem;">Nhãn bài nghe (ví dụ: 课文 4 / Bài nghe 1):</label>' +
              '<input type="text" class="form-control" data-ls-label value="' + escapeHtml(data.context_label || '') + '" placeholder="Ví dụ: 课文 4">' +
            '</div>' +
            '<div>' +
              '<label class="form-label" style="font-size:0.8125rem;">Mã file nghe hiển thị cạnh loa (ví dụ: 1-7):</label>' +
              '<input type="text" class="form-control" data-ls-audio-label="' + escapeHtml(sec.section_id) + '" value="' + escapeHtml(data.audio_label || '') + '" placeholder="Ví dụ: 1-7 hoặc Hội thoại 1">' +
            '</div>' +
          '</div>'
        : '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Nhãn bài nghe chung (ví dụ: Nghe câu ngắn / Part 1):</label>' +
            '<input type="text" class="form-control" data-ls-label value="' + escapeHtml(data.context_label || '') + '" placeholder="Ví dụ: Phần nghe từng câu">' +
          '</div>';

      const questionsHtml = items
        .map(function (item, idx) {
          const opts = item.options || ['', '', '', ''];
          const optionsHtml = optLetters
            .map(function (letter, optIdx) {
              const val = opts[optIdx] || '';
              const isChecked = Number(item.correctIndex) === optIdx;
              const ph = optIdx === 3
                ? 'Nhập đáp án D (bỏ trống nếu chỉ dùng 3 đáp án A, B, C)...'
                : 'Nhập đáp án ' + letter + '...';
              return (
                '<div class="gform-option-row">' +
                '<label class="gform-option-radio-wrap" title="Tích chọn để đặt làm đáp án đúng">' +
                '<input type="radio" name="ls_correct_' +
                sec.section_id +
                '_' +
                item.id +
                '" value="' +
                optIdx +
                '"' +
                (isChecked ? ' checked' : '') +
                ' data-ls-radio="' +
                sec.section_id +
                ':' +
                item.id +
                ':' +
                optIdx +
                '">' +
                '<span class="gform-opt-label">' +
                '<strong class="gform-opt-letter">' +
                letter +
                '</strong>' +
                '<span class="gform-opt-badge">(Đáp án đúng)</span>' +
                '</span>' +
                '</label>' +
                '<input type="text" class="form-control" data-ls-opt="' +
                sec.section_id +
                ':' +
                item.id +
                ':' +
                optIdx +
                '" value="' +
                escapeHtml(val) +
                '" placeholder="' +
                ph +
                '">' +
                '</div>'
              );
            })
            .join('');

          const perQuestionAudioHtml = listeningMode === 'per_question'
            ? '<div class="listening-question-audio-box">' +
                '<div style="font-size:0.8125rem;font-weight:700;color:var(--color-primary-deep);">File nghe riêng cho Câu ' + (idx + 1) + '</div>' +
                renderListeningAudioEditorHtml({
                  exerciseId: ownerEx ? ownerEx.exercise_id : '',
                  targetKey: sec.section_id + ':' + item.id,
                  playerId: 'ls-builder-' + sec.section_id + '-' + item.id,
                  audioLabel: item.audio_label || '',
                  audioUrl: item.audio_url || '',
                  duration: item.audio_duration || '00:25',
                  defaultLabel: 'Nghe câu ' + (idx + 1),
                  includeLabelField: true,
                  labelPlaceholder: 'Câu ' + (idx + 1)
                }) +
              '</div>'
            : '';

          return (
            '<div class="gform-question-card" data-ls-qcard="' +
            escapeHtml(item.id) +
            '">' +
            '<div class="gform-question-header">' +
            '<strong style="color:var(--ink);">Câu hỏi nghe ' +
            (idx + 1) +
            '</strong>' +
            '<button type="button" class="btn-danger-outline" data-delete-ls-q="' +
            escapeHtml(sec.section_id + ':' + item.id) +
            '">✕ Xóa câu này</button>' +
            '</div>' +
            perQuestionAudioHtml +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Câu hỏi (ví dụ: 李文回北京的路上花了多长时间？):</label>' +
            '<input type="text" class="form-control" data-ls-prompt="' +
            escapeHtml(sec.section_id + ':' + item.id) +
            '" value="' +
            escapeHtml(item.prompt || '') +
            '" placeholder="Nhập câu hỏi theo nội dung đoạn nghe...">' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:8px;">' +
            '<label class="form-label" style="font-size:0.8125rem;margin-bottom:0;">Lựa chọn đáp án (Tích tròn đáp án đúng; có thể bỏ trống D nếu chỉ dùng A, B, C):</label>' +
            optionsHtml +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Giải thích đáp án (Hiện sau khi học sinh nộp bài):</label>' +
            '<input type="text" class="form-control" data-ls-exp="' +
            escapeHtml(sec.section_id + ':' + item.id) +
            '" value="' +
            escapeHtml(item.explanation || '') +
            '" placeholder="Ví dụ: Trong bài nghe có câu...">' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      return (
        '<div>' +
        '<div class="listening-builder-media-box">' +
        '<div class="listening-mode-bar">' +
        '<span class="listening-mode-label">Hình thức file nghe:</span>' +
        '<input type="hidden" data-ls-mode value="' + listeningMode + '">' +
        '<div class="filter-pill-group" role="group" aria-label="Chọn dạng bài nghe hiểu">' +
        '<button type="button" class="filter-pill' + (listeningMode === 'shared' ? ' is-active' : '') + '" data-ls-mode-btn="' + escapeHtml(sec.section_id + ':shared') + '">1. Một file nghe cho nhiều câu</button>' +
        '<button type="button" class="filter-pill' + (listeningMode === 'per_question' ? ' is-active' : '') + '" data-ls-mode-btn="' + escapeHtml(sec.section_id + ':per_question') + '">2. Mỗi câu hỏi 1 file nghe</button>' +
        '</div>' +
        '</div>' +
        sectionAudioEditorHtml +
        '<div class="form-row-2">' +
        '<div>' +
        '<label class="form-label" style="font-size:0.8125rem;">' + (listeningMode === 'per_question' ? 'Ngữ cảnh / Tiêu đề chung (nếu có):' : 'Ngữ cảnh / Tiêu đề đoạn nghe:') + '</label>' +
        '<input type="text" class="form-control" data-ls-title value="' +
        escapeHtml(data.context_title || '') +
        '" placeholder="' + (listeningMode === 'per_question' ? 'Ví dụ: Nghe từng câu ngắn và chọn đáp án đúng' : 'Ví dụ: 在宾馆房间，李文在写日记。') + '">' +
        '</div>' +
        '<div>' +
        '<label class="form-label" style="font-size:0.8125rem;">Hướng dẫn làm bài:</label>' +
        '<input type="text" class="form-control" data-ls-subtitle value="' +
        escapeHtml(data.context_subtitle || '') +
        '" placeholder="' + (listeningMode === 'per_question' ? 'Ví dụ: Bấm nghe từng câu và chọn đáp án đúng.' : 'Ví dụ: Nghe đoạn hội thoại 2 lần và chọn đáp án đúng.') + '">' +
        '</div>' +
        '</div>' +
        (renderBuilderSectionMediaHtml(sec, false)) +
        (listeningMode === 'shared'
          ? renderListeningAudioEditorHtml({
              exerciseId: ownerEx ? ownerEx.exercise_id : '',
              targetKey: sec.section_id,
              playerId: 'ls-builder-' + sec.section_id,
              audioLabel: data.audio_label || '',
              audioUrl: data.audio_url || '',
              duration: data.audio_duration || '00:45',
              defaultLabel: 'Nghe thử',
              includeLabelField: false
            })
          : '<div style="font-size:0.8125rem;color:var(--color-muted-foreground);font-weight:600;">Đang bật chế độ Mỗi câu hỏi 1 file nghe riêng — giáo viên tải file audio, ghi âm hoặc dán link file nghe trực tiếp trong từng thẻ câu hỏi bên dưới.</div>') +
        '<details class="listening-script-box"' + (data.listening_script ? ' open' : '') + ' style="margin-top:10px;">' +
          '<summary style="cursor:pointer;font-size:0.8125rem;font-weight:700;color:var(--color-primary-deep);">Lời thoại đọc phần nghe (chỉ giáo viên xem — dùng đọc trên lớp hoặc thu âm)</summary>' +
          '<textarea class="form-control" rows="4" data-ls-script style="margin-top:8px;" placeholder="Dán lời thoại đọc cho giáo viên nếu có...">' +
            escapeHtml(data.listening_script || '') +
          '</textarea>' +
        '</details>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:12px;margin-bottom:12px;">' +
        questionsHtml +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-add-ls-q="' +
        escapeHtml(sec.section_id) +
        '">' +
        '<span>+ Thêm câu hỏi nghe mới</span>' +
        '</button>' +
        '</div>'
      );
    } else if (sec.type === 'short_answer') {
      const items = (sec.data && sec.data.items) || [];
      const passageVal = (sec.data && sec.data.passage) ? String(sec.data.passage) : '';
      const questionsHtml = items
        .map(function (item, idx) {
          const acceptedStr = Array.isArray(item.accepted) ? item.accepted.join(' / ') : item.accepted || '';
          const isAuto = Array.isArray(item.accepted) && item.accepted.length > 0 && item.mode !== 'manual';
          const itemPts = Number(item && item.points) > 0 ? Number(item.points) : 1;
          return (
            '<div class="gform-question-card" data-sa-qcard="' +
            escapeHtml(item.id) +
            '">' +
            '<div class="gform-question-header">' +
            '<div style="display:flex;align-items:center;gap:8px;">' +
            '<strong style="color:var(--color-primary-deep);">Câu ' + (idx + 1) + (itemPts !== 1 ? (' (' + itemPts + 'đ)') : '') + '</strong>' +
            '<span class="status-badge ' + (isAuto ? 'status-graded' : 'status-submitted') + '" style="font-size:0.75rem;">' +
            (isAuto ? 'Tự động chấm' : 'Chờ cô chấm') +
            '</span>' +
            '</div>' +
            '<button type="button" class="btn-danger-outline" data-delete-sa-q="' +
            escapeHtml(sec.section_id + ':' + item.id) +
            '">✕ Xóa câu này</button>' +
            '</div>' +
            '<div class="form-row-2">' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Đề bài / Chỗ trống (ví dụ: 1. ____ āi):</label>' +
            '<input type="text" class="form-control" data-sa-prompt value="' +
            escapeHtml(item.prompt || '') +
            '" placeholder="Ví dụ: 1. ____ āi">' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Gợi ý ngắn (tùy chọn):</label>' +
            '<input type="text" class="form-control" data-sa-hint value="' +
            escapeHtml(item.hint || '') +
            '" placeholder="Ví dụ: Ví dụ: B-A-C-E-D">' +
            '</div>' +
            '</div>' +
            '<div class="form-row-2">' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Đáp án chấp nhận (ngăn cách bởi /, bỏ trống = chấm tay):</label>' +
            '<input type="text" class="form-control" data-sa-acc value="' +
            escapeHtml(acceptedStr) +
            '" placeholder="Ví dụ: b hoặc D-C-A-E-B">' +
            '</div>' +
            '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Giải thích đáp án (tùy chọn):</label>' +
            '<input type="text" class="form-control" data-sa-exp value="' +
            escapeHtml(item.explanation || '') +
            '" placeholder="Hiện cho học sinh xem sau khi nộp...">' +
            '</div>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      return (
        '<div>' +
        '<div class="form-row-2" style="margin-bottom:12px;">' +
          '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Tên phần câu hỏi:</label>' +
            '<input type="text" class="form-control" data-sa-sec-title value="' + escapeHtml(sec.title || '') + '" placeholder="Ví dụ: II. 听录音，写出听到的声母">' +
          '</div>' +
          '<div>' +
            '<label class="form-label" style="font-size:0.8125rem;">Hướng dẫn làm bài cho phần này:</label>' +
            '<input type="text" class="form-control" data-sa-sec-desc value="' + escapeHtml(sec.description || '') + '" placeholder="Ví dụ: Chỉ cần viết thanh mẫu, không viết hoa...">' +
          '</div>' +
        '</div>' +
        '<details class="listening-script-box"' + (passageVal ? ' open' : '') + ' style="margin-bottom:12px;">' +
          '<summary style="cursor:pointer;font-size:0.8125rem;font-weight:700;color:var(--color-primary-deep);">Đoạn văn đọc hiểu chung cho phần này (tùy chọn)</summary>' +
          '<textarea class="form-control" rows="4" data-sa-passage style="margin-top:8px;" placeholder="Dán đoạn văn đọc hiểu nếu các câu hỏi bên dưới cùng dựa trên một đoạn văn...">' +
            escapeHtml(passageVal) +
          '</textarea>' +
        '</details>' +
        renderBuilderSectionMediaHtml(sec, true) +
        (items.length > 1
          ? '<div class="bulk-answer-bar">' +
              '<label class="form-label" style="font-size:0.8125rem;margin:0;">Điền nhanh đáp án cho cả ' + items.length + ' câu trong phần (để bật tự chấm ngay):</label>' +
              '<div class="bulk-answer-row">' +
                '<input type="text" class="form-control" data-sa-bulk-input="' + escapeHtml(sec.section_id) + '" placeholder="Dán ' + items.length + ' đáp án cách nhau bởi dấu phẩy hoặc dấu cách (ví dụ: b, p, m, f...)">' +
                '<button type="button" class="btn btn-secondary btn-sm" data-sa-bulk-apply="' + escapeHtml(sec.section_id) + '">Áp dụng hàng loạt</button>' +
              '</div>' +
            '</div>'
          : '') +
        '<div style="display:flex;flex-direction:column;gap:12px;margin-bottom:12px;">' +
        questionsHtml +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-add-sa-q="' +
        escapeHtml(sec.section_id) +
        '">' +
        '<span>+ Thêm câu trả lời ngắn</span>' +
        '</button>' +
        '</div>'
      );
    }
    return '';
  }

  function bindBuilderInteractiveEvents(ex) {
    // Live Total Score Summary Sync on Section Score Change
    document.querySelectorAll('[data-sec-score]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        let sum = 0;
        document.querySelectorAll('[data-sec-score]').forEach(function (el) {
          sum += parseInt(el.value, 10) || 0;
        });
        ex.total_score = sum;
        markPracticeExerciseDirty(ex, false);
      });
    });

    const builderListEl = document.getElementById('teacher-builder-sections-list');
    if (builderListEl && builderListEl.dataset.dirtyBound !== '1') {
      builderListEl.dataset.dirtyBound = '1';
      builderListEl.addEventListener('input', function (ev) {
        if (!ev.target || ev.target.hasAttribute('data-sec-score')) return;
        const activeEx = getActivePracticeExercise();
        if (activeEx) markPracticeExerciseDirty(activeEx, false);
      });
      builderListEl.addEventListener('change', function (ev) {
        if (
          !ev.target ||
          ev.target.type === 'file' ||
          ev.target.hasAttribute('data-ls-audio-upload') ||
          ev.target.hasAttribute('data-sec-score')
        ) {
          return;
        }
        const activeEx = getActivePracticeExercise();
        if (activeEx) {
          collectExerciseFromDom();
          markPracticeExerciseDirty(activeEx, true);
        }
      });
    }

    // 1. Move Up / Down / Delete Section
    document.querySelectorAll('[data-sec-move-up]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const idx = parseInt(btn.getAttribute('data-sec-move-up'), 10);
        if (idx > 0) {
          const temp = ex.sections[idx];
          ex.sections[idx] = ex.sections[idx - 1];
          ex.sections[idx - 1] = temp;
          ex.sections.forEach(function (s, i) {
            s.section_num = i + 1;
          });
          savePracticeDraftLocally(ex);
          renderTeacherPracticeTab();
        }
      });
    });

    document.querySelectorAll('[data-sec-move-down]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const idx = parseInt(btn.getAttribute('data-sec-move-down'), 10);
        if (idx < ex.sections.length - 1) {
          const temp = ex.sections[idx];
          ex.sections[idx] = ex.sections[idx + 1];
          ex.sections[idx + 1] = temp;
          ex.sections.forEach(function (s, i) {
            s.section_num = i + 1;
          });
          savePracticeDraftLocally(ex);
          renderTeacherPracticeTab();
        }
      });
    });

    document.querySelectorAll('[data-sec-delete]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const secId = btn.getAttribute('data-sec-delete');
        if (window.confirm('Cô có chắc muốn xóa phần này khỏi bài tập không?')) {
          collectExerciseFromDom();
          ex.sections = ex.sections.filter(function (s) {
            return s.section_id !== secId;
          });
          ex.sections.forEach(function (s, i) {
            s.section_num = i + 1;
          });
          let total = 0;
          ex.sections.forEach(function (s) {
            total += Number(s.max_score || 0);
          });
          ex.total_score = total;
          savePracticeDraftLocally(ex);
          renderTeacherPracticeTab();
          showToast('Đã xóa phần bài tập! Nhớ bấm "Lưu đề nhanh" để lưu thay đổi.');
        }
      });
    });

    // 2. Matching: Add Row / Delete Row
    document.querySelectorAll('[data-add-matching-row]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const secId = btn.getAttribute('data-add-matching-row');
        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data) return;

        if (!Array.isArray(sec.data.left)) sec.data.left = [];
        if (!Array.isArray(sec.data.right)) sec.data.right = [];
        if (!sec.data.answer) sec.data.answer = {};

        const nextLeftId = sec.data.left.length + 1;
        const nextRightId = String.fromCharCode(65 + sec.data.right.length);

        sec.data.left.push({ id: nextLeftId, hanzi: '', pinyin: '' });
        sec.data.right.push({ id: nextRightId, text: '' });
        sec.data.answer[String(nextLeftId)] = nextRightId;
        sec.max_score = sec.data.left.length;

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    document.querySelectorAll('[data-delete-matching-row]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const parts = btn.getAttribute('data-delete-matching-row').split(':');
        const secId = parts[0];
        const leftId = parseInt(parts[1], 10);

        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data || !Array.isArray(sec.data.left)) return;

        const idx = sec.data.left.findIndex(function (l) {
          return l.id === leftId;
        });
        if (idx >= 0) {
          sec.data.left.splice(idx, 1);
          if (sec.data.right && sec.data.right[idx]) {
            sec.data.right.splice(idx, 1);
          }
          // Re-key matching
          const newLeft = [];
          const newRight = [];
          const newAnswer = {};
          sec.data.left.forEach(function (l, i) {
            const newLId = i + 1;
            const newRId = String.fromCharCode(65 + i);
            newLeft.push({ id: newLId, hanzi: l.hanzi, pinyin: l.pinyin });
            const rText = sec.data.right && sec.data.right[i] ? sec.data.right[i].text : '';
            newRight.push({ id: newRId, text: rText });
            newAnswer[String(newLId)] = newRId;
          });
          sec.data.left = newLeft;
          sec.data.right = newRight;
          sec.data.answer = newAnswer;
          sec.max_score = newLeft.length;

          savePracticeDraftLocally(ex);
          renderTeacherPracticeTab();
        }
      });
    });

    // 3. Multiple Choice: Add Question / Delete Question / Radio Change
    document.querySelectorAll('[data-add-mc-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const secId = btn.getAttribute('data-add-mc-q');
        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data) return;
        if (!Array.isArray(sec.data.items)) sec.data.items = [];

        sec.data.items.push({
          id: 'MC_' + Date.now(),
          prompt: '',
          speakWord: '',
          options: ['', '', '', ''],
          correctIndex: 0,
          explanation: ''
        });
        sec.max_score = sec.data.items.length;

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    document.querySelectorAll('[data-delete-mc-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const parts = btn.getAttribute('data-delete-mc-q').split(':');
        const secId = parts[0];
        const itemId = parts[1];

        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data || !Array.isArray(sec.data.items)) return;

        sec.data.items = sec.data.items.filter(function (it) {
          return it.id !== itemId;
        });
        sec.max_score = sec.data.items.length;

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    document.querySelectorAll('[data-mc-radio]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        collectExerciseFromDom();
        savePracticeDraftLocally(ex);
      });
    });

    // 4. Fill Blank: Add Question / Delete Question
    document.querySelectorAll('[data-add-fb-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const secId = btn.getAttribute('data-add-fb-q');
        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data) return;
        if (!Array.isArray(sec.data.items)) sec.data.items = [];

        sec.data.items.push({
          id: 'FB_' + Date.now(),
          text: '',
          hint: '',
          answer: ''
        });
        sec.max_score = sec.data.items.length;

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    document.querySelectorAll('[data-delete-fb-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const parts = btn.getAttribute('data-delete-fb-q').split(':');
        const secId = parts[0];
        const itemId = parts[1];

        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data || !Array.isArray(sec.data.items)) return;

        sec.data.items = sec.data.items.filter(function (it) {
          return it.id !== itemId;
        });
        sec.max_score = sec.data.items.length;

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    // 5. Error Correction: Add Question / Delete Question
    document.querySelectorAll('[data-add-err-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const secId = btn.getAttribute('data-add-err-q');
        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data) return;
        if (!Array.isArray(sec.data.items)) sec.data.items = [];

        sec.data.items.push({
          id: 'ERR_' + Date.now(),
          wrong: '',
          situation: '',
          accepted: [],
          explanation: ''
        });
        sec.max_score = sec.data.items.length;

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    document.querySelectorAll('[data-delete-err-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const parts = btn.getAttribute('data-delete-err-q').split(':');
        const secId = parts[0];
        const itemId = parts[1];

        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data || !Array.isArray(sec.data.items)) return;

        sec.data.items = sec.data.items.filter(function (it) {
          return it.id !== itemId;
        });
        sec.max_score = sec.data.items.length;

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    // 6. Translation: Add Question / Delete Question
    document.querySelectorAll('[data-add-tr-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const secId = btn.getAttribute('data-add-tr-q');
        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data) return;
        if (!Array.isArray(sec.data.items)) sec.data.items = [];

        sec.data.items.push({
          id: 'TR_' + Date.now(),
          direction: 'vi->zh',
          mode: 'exact',
          prompt: '',
          accepted: [],
          grading_note: '',
          explanation: ''
        });
        sec.max_score = sec.data.items.length;

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    document.querySelectorAll('[data-delete-tr-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const parts = btn.getAttribute('data-delete-tr-q').split(':');
        const secId = parts[0];
        const itemId = parts[1];

        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data || !Array.isArray(sec.data.items)) return;

        sec.data.items = sec.data.items.filter(function (it) {
          return it.id !== itemId;
        });
        sec.max_score = sec.data.items.length;

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    // 7. Listening MC: Switch Mode, Add / Delete Question, Upload Audio, Record Mic, Preview TTS, Clear Audio
    function resolveListeningAudioTarget(targetKey, exerciseObj) {
      const targetEx = exerciseObj || ex;
      const key = String(targetKey || '');
      const sepIdx = key.indexOf(':');
      const secId = sepIdx >= 0 ? key.slice(0, sepIdx) : key;
      const itemId = sepIdx >= 0 ? key.slice(sepIdx + 1) : '';
      const sec = ((targetEx && targetEx.sections) || []).find(function (s) {
        return s.section_id === secId;
      });
      if (!sec || !sec.data) return null;

      if (!itemId) {
        return {
          sec: sec,
          item: null,
          targetObj: sec.data,
          defaultDuration: '00:45',
          defaultLabelPrefix: '',
          loadingTitle: 'Đang lưu tệp âm thanh bài nghe...'
        };
      }
      const items = sec.data.items || [];
      const itemIdx = items.findIndex(function (it) {
        return it.id === itemId;
      });
      if (itemIdx < 0) return null;
      return {
        sec: sec,
        item: items[itemIdx],
        targetObj: items[itemIdx],
        defaultDuration: '00:25',
        defaultLabelPrefix: 'Câu ' + (itemIdx + 1),
        loadingTitle: 'Đang lưu tệp âm thanh Câu ' + (itemIdx + 1) + '...'
      };
    }

    async function persistListeningAudioCapture(targetExId, targetKey, opts) {
      const dataUrl = opts && opts.dataUrl ? String(opts.dataUrl).trim() : '';
      if (!dataUrl) {
        showToast('Không đọc được dữ liệu âm thanh. Vui lòng thử chọn hoặc ghi âm lại.');
        return;
      }

      const activeEx = getActivePracticeExercise();
      const liveEx =
        (activeEx && activeEx.exercise_id === targetExId ? activeEx : null) ||
        (state.practiceExercises || []).find(function (e) {
          return e.exercise_id === targetExId;
        }) ||
        ex;

      if (activeEx && liveEx && activeEx.exercise_id === liveEx.exercise_id) {
        collectExerciseFromDom();
      }

      const resolved = resolveListeningAudioTarget(targetKey, liveEx);
      if (!resolved) {
        showToast('Không tìm thấy phần nghe để gắn file âm thanh. Vui lòng thử lại.');
        return;
      }

      resolved.targetObj.audio_url = dataUrl;
      resolved.targetObj.audio_duration = (opts && opts.duration) || resolved.defaultDuration;
      if (opts && opts.suggestedLabel && !resolved.targetObj.audio_label) {
        resolved.targetObj.audio_label = resolved.defaultLabelPrefix || opts.suggestedLabel;
      }

      let backupClip = null;
      if (dataUrl.indexOf('data:') === 0 && window.StudySnapPracticeAudioBackup) {
        try {
          backupClip = await window.StudySnapPracticeAudioBackup.addTake({
            exerciseId: liveEx.exercise_id,
            exerciseTitle: liveEx.title || '',
            targetKey: targetKey,
            label: resolved.targetObj.audio_label || resolved.defaultLabelPrefix || 'Audio bài nghe',
            duration: resolved.targetObj.audio_duration,
            dataUrl: dataUrl,
            status: 'pending_upload'
          });
          if (backupClip && backupClip.id) {
            resolved.targetObj._audio_backup_id = backupClip.id;
          }
        } catch (bkErr) {
          // Non-fatal backup error
        }
      }

      const urlInputEl = document.querySelector('[data-ls-audio-url="' + targetKey + '"]');
      if (urlInputEl) {
        urlInputEl.value = dataUrl;
      }
      savePracticeDraftLocally(liveEx);
      cancelPracticeAutoSaveTimer(liveEx.exercise_id);

      if (
        window.StudySnapAuth &&
        typeof window.StudySnapAuth.isHttpRuntime === 'function' &&
        window.StudySnapAuth.isHttpRuntime() &&
        typeof window.StudySnapAuth.syncSessionFromServer === 'function'
      ) {
        const sesChk = await window.StudySnapAuth.syncSessionFromServer('teacher', { noRedirect: true });
        if (sesChk && sesChk.checked && (!sesChk.authenticated || sesChk.roleMismatch)) {
          if (backupClip && window.StudySnapPracticeAudioBackup) {
            await window.StudySnapPracticeAudioBackup.markStatus(backupClip.id, 'backup_only');
          }
          if (typeof window.__ssNotifySessionExpiredSilent === 'function') {
            window.__ssNotifySessionExpiredSilent();
          }
          renderTeacherPracticeTab();
          showToast('Phiên Giáo viên đã hết hạn — bản thu đã lưu an toàn trên máy! Hãy mở đăng nhập tab mới rồi bấm "Lưu đề nhanh".');
          return;
        }
      }

      const safeReRenderPracticeTab = function () {
        if (window.StudySnapAudio && typeof window.StudySnapAudio.isRecordingOrProcessing === 'function' && window.StudySnapAudio.isRecordingOrProcessing()) {
          return;
        }
        renderTeacherPracticeTab();
      };

      const saveRes = await runWithLoading(
        (opts && opts.triggerBtn) || null,
        (opts && opts.btnLoadingText) || null,
        async function () {
          return await window.StudySnapStore.savePracticeExercise(state, liveEx, { skipStateOverwrite: true });
        },
        {
          title: resolved.loadingTitle,
          desc: (opts && opts.loadingDesc) || 'Hệ thống đang tải lên Google Drive và đồng bộ tệp âm thanh cho bài tập.'
        }
      );

      const latestEx =
        (state.practiceExercises || []).find(function (e) {
          return e.exercise_id === liveEx.exercise_id;
        }) || liveEx;
      if (saveRes && saveRes.practiceExercise) {
        mergeResolvedMediaUrlsIntoLiveExercise(latestEx, saveRes.practiceExercise);
      }
      const verifiedTarget = resolveListeningAudioTarget(targetKey, latestEx);
      const savedUrl = verifiedTarget && verifiedTarget.targetObj ? String(verifiedTarget.targetObj.audio_url || '').trim() : '';
      const hasGasBridge = Boolean(window.StudySnapStore && window.StudySnapStore.getGasUrl && window.StudySnapStore.getGasUrl());
      const hasUploadedRemoteAudio = Boolean(savedUrl && savedUrl.indexOf('data:') !== 0);
      const audioPersistedOk = hasGasBridge ? hasUploadedRemoteAudio : Boolean(savedUrl);

      if (saveRes && saveRes.ok === true && audioPersistedOk) {
        if (verifiedTarget && verifiedTarget.targetObj && hasUploadedRemoteAudio) {
          delete verifiedTarget.targetObj._audio_backup_id;
        }
        if (backupClip && window.StudySnapPracticeAudioBackup) {
          await window.StudySnapPracticeAudioBackup.markStatus(backupClip.id, 'uploaded', {
            remoteUrl: hasUploadedRemoteAudio ? savedUrl : ''
          });
        }
        clearPracticeExerciseDirty(liveEx.exercise_id);
        safeReRenderPracticeTab();
        showToast((opts && opts.successToast) || 'Đã tải lên và lưu file nghe!');
      } else {
        if (backupClip && window.StudySnapPracticeAudioBackup) {
          await window.StudySnapPracticeAudioBackup.markStatus(backupClip.id, 'backup_only');
        }
        markPracticeExerciseDirty(latestEx, true);
        if (saveRes && saveRes.sessionExpired && typeof window.__ssNotifySessionExpiredSilent === 'function') {
          window.__ssNotifySessionExpiredSilent();
        }
        safeReRenderPracticeTab();
        const errMsg =
          (saveRes && saveRes.error) ||
          (opts && opts.fallbackError) ||
          'Chưa thể tải file nghe lên Google Drive / máy chủ (bản thu đã lưu dự phòng trên máy — hãy thử bấm "Lưu đề nhanh").';
        showToast(errMsg);
      }
    }

    document.querySelectorAll('[data-ls-mode-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const val = btn.getAttribute('data-ls-mode-btn') || '';
        const sepIdx = val.indexOf(':');
        if (sepIdx < 0) return;
        const secId = val.slice(0, sepIdx);
        const nextMode = val.slice(sepIdx + 1) === 'per_question' ? 'per_question' : 'shared';

        collectExerciseFromDom();
        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data) return;
        const prevMode = sec.data.listening_mode === 'per_question' ? 'per_question' : 'shared';
        if (prevMode === nextMode) return;

        sec.data.listening_mode = nextMode;
        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
        showToast(
          nextMode === 'per_question'
            ? 'Đã chuyển sang dạng: Mỗi câu hỏi 1 file nghe riêng.'
            : 'Đã chuyển sang dạng: 1 file nghe chung cho cả phần.'
        );
      });
    });

    function updateExerciseTotalScore(targetEx) {
      let sum = 0;
      ((targetEx && targetEx.sections) || []).forEach(function (s) {
        sum += Number(s.max_score || 0);
      });
      if (targetEx) targetEx.total_score = sum;
    }

    document.querySelectorAll('[data-add-ls-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const secId = btn.getAttribute('data-add-ls-q');
        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data) return;
        if (!Array.isArray(sec.data.items)) sec.data.items = [];

        sec.data.items.push({
          id: 'LS_' + Date.now(),
          prompt: '',
          audio_label: '',
          audio_url: '',
          audio_duration: '00:25',
          options: ['', '', '', ''],
          correctIndex: 0,
          explanation: ''
        });
        sec.max_score = sec.data.items.length;
        updateExerciseTotalScore(ex);

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    document.querySelectorAll('[data-delete-ls-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const parts = btn.getAttribute('data-delete-ls-q').split(':');
        const secId = parts[0];
        const itemId = parts[1];

        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data || !Array.isArray(sec.data.items)) return;

        sec.data.items = sec.data.items.filter(function (it) {
          return it.id !== itemId;
        });
        sec.max_score = Math.max(1, sec.data.items.length);
        updateExerciseTotalScore(ex);

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    document.querySelectorAll('[data-ls-radio]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        collectExerciseFromDom();
        savePracticeDraftLocally(ex);
      });
    });

    document.querySelectorAll('[data-ls-audio-upload]').forEach(function (inp) {
      inp.addEventListener('change', function (ev) {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
        const file = inp.files && inp.files[0];
        if (!file || !window.StudySnapAudio) return;
        const targetKey = inp.getAttribute('data-ls-audio-upload');
        const targetExId = ex.exercise_id;
        inp.value = '';
        collectExerciseFromDom();
        if (!resolveListeningAudioTarget(targetKey, ex)) return;

        window.StudySnapAudio.readUploadedMediaFile(file, async function (mediaInfo) {
          await persistListeningAudioCapture(targetExId, targetKey, {
            dataUrl: mediaInfo && mediaInfo.dataUrl,
            duration: mediaInfo && mediaInfo.duration,
            suggestedLabel: file.name.replace(/\.[^/.]+$/, ''),
            loadingDesc: 'Hệ thống đang tải lên Google Drive và đồng bộ tệp âm thanh cho bài tập.',
            successToast: 'Đã tải lên và lưu file nghe: ' + file.name,
            fallbackError:
              'Chưa thể tải file nghe lên Google Drive / máy chủ (tệp đang giữ tạm để nghe thử trên máy này — hãy thử bấm "Lưu đề nhanh").'
          });
        });
      });
    });

    document.querySelectorAll('[data-ls-audio-url]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const targetKey = inp.getAttribute('data-ls-audio-url');
        collectExerciseFromDom();
        const resolved = resolveListeningAudioTarget(targetKey);
        if (!resolved) return;
        resolved.targetObj.audio_url = inp.value.trim();
        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    document.querySelectorAll('[data-ls-audio-rec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!window.StudySnapAudio) return;
        const targetKey = btn.getAttribute('data-ls-audio-rec');
        const targetExId = ex.exercise_id;
        const labelSpan = btn.querySelector('span');
        if (btn.getAttribute('data-recording') === '1') {
          btn.disabled = true;
          btn.setAttribute('data-recording', '0');
          if (labelSpan) labelSpan.textContent = 'Đang lọc tạp âm & cắt im lặng...';
          window.StudySnapAudio.stopRecording();
          return;
        }

        if (window.StudySnapAudio && typeof window.StudySnapAudio.isRecordingOrProcessing === 'function' && window.StudySnapAudio.isRecordingOrProcessing()) {
          showToast('Đang ghi âm hoặc xử lý bản thu ở câu khác — hãy bấm Dừng và đợi 1–2 giây rồi hãy ghi câu tiếp theo.');
          return;
        }

        collectExerciseFromDom();
        if (!resolveListeningAudioTarget(targetKey, ex)) return;

        btn.setAttribute('data-recording', '1');
        window.StudySnapAudio.startRecording(
          function (timeStr) {
            if (labelSpan) labelSpan.textContent = 'Đang thu ' + timeStr + ' (Bấm dừng)';
          },
          async function (recInfo) {
            btn.disabled = false;
            btn.setAttribute('data-recording', '0');
            if (labelSpan) labelSpan.textContent = 'Ghi âm trực tiếp';
            await persistListeningAudioCapture(targetExId, targetKey, {
              triggerBtn: btn,
              btnLoadingText: 'Đang lưu bản thu...',
              dataUrl: recInfo && recInfo.dataUrl,
              duration: (recInfo && recInfo.duration) || '00:30',
              loadingDesc: 'Hệ thống đang đồng bộ bản ghi âm lên máy chủ.',
              successToast:
                recInfo && recInfo.trimmedSeconds >= 1
                  ? 'Đã ghi âm, lọc tạp âm & cắt ' + recInfo.trimmedSeconds + 's khoảng trống (' + recInfo.duration + ')!'
                  : 'Đã ghi âm & lọc tạp âm (' + (recInfo ? recInfo.duration : '00:30') + ')!',
              fallbackError: 'Chưa đồng bộ được bản ghi âm lên máy chủ. Hãy bấm "Lưu đề nhanh" để thử lại.'
            });
          },
          function (errMsg) {
            btn.disabled = false;
            btn.setAttribute('data-recording', '0');
            if (labelSpan) labelSpan.textContent = 'Ghi âm trực tiếp';
            showToast(errMsg || 'Không thể mở micro để ghi âm.');
          }
        );
      });
    });

    document.querySelectorAll('[data-ls-audio-clear]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const targetKey = btn.getAttribute('data-ls-audio-clear');
        const resolved = resolveListeningAudioTarget(targetKey);
        if (!resolved) return;
        resolved.targetObj.audio_url = '';
        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
        showToast('Đã gỡ file âm thanh. Nhớ bấm "Lưu đề nhanh" để lưu thay đổi.');
      });
    });

    // 8. Short Answer & Section Media Events (Add / Delete / Bulk Answer / Image Upload)
    document.querySelectorAll('[data-add-sa-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const secId = btn.getAttribute('data-add-sa-q');
        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data) return;
        if (!Array.isArray(sec.data.items)) sec.data.items = [];
        const nextIdx = sec.data.items.length + 1;
        sec.data.items.push({
          id: 'SA_' + Date.now() + '_' + nextIdx,
          prompt: nextIdx + '. ',
          hint: '',
          mode: 'manual',
          accepted: [],
          grading_note: '',
          explanation: ''
        });
        sec.max_score = sec.data.items.length;
        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    document.querySelectorAll('[data-delete-sa-q]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        collectExerciseFromDom();
        const parts = String(btn.getAttribute('data-delete-sa-q') || '').split(':');
        const secId = parts[0];
        const itemId = parts[1];
        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data || !Array.isArray(sec.data.items)) return;
        sec.data.items = sec.data.items.filter(function (it) {
          return it.id !== itemId;
        });
        sec.max_score = Math.max(1, sec.data.items.length);
        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
      });
    });

    document.querySelectorAll('[data-sa-bulk-apply]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const secId = btn.getAttribute('data-sa-bulk-apply');
        const inp = document.querySelector('[data-sa-bulk-input="' + secId + '"]');
        const raw = inp ? String(inp.value || '').trim() : '';
        if (!raw) {
          showToast('Vui lòng nhập danh sách đáp án (cách nhau bằng dấu phẩy hoặc xuống dòng)!');
          if (inp) inp.focus();
          return;
        }

        collectExerciseFromDom();
        const sec = (ex.sections || []).find(function (s) {
          return s.section_id === secId;
        });
        if (!sec || !sec.data || !Array.isArray(sec.data.items)) return;

        let parts = raw.split(/[,;\r\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
        if (parts.length === 1) {
          const spaceTokens = raw.split(/\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
          if (spaceTokens.length > 1) parts = spaceTokens;
        }
        parts = parts.map(function (token) {
          return token.replace(/^\d{1,2}\.\s*/, '').trim();
        }).filter(Boolean);

        let updatedCount = 0;
        sec.data.items.forEach(function (item, idx) {
          if (parts[idx] !== undefined && parts[idx] !== '') {
            item.accepted = parts[idx].split(/[\/]/).map(function (x) { return x.trim(); }).filter(Boolean);
            item.mode = item.accepted.length > 0 ? 'exact' : 'manual';
            updatedCount++;
          }
        });

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
        showToast('Đã điền đáp án tự chấm cho ' + updatedCount + '/' + sec.data.items.length + ' câu!');
      });
    });

    document.querySelectorAll('[data-sec-img-upload]').forEach(function (fileInp) {
      fileInp.addEventListener('change', function (ev) {
        const file = ev.target.files && ev.target.files[0];
        const secId = fileInp.getAttribute('data-sec-img-upload');
        if (!file || !secId) return;
        if (file.size > 4 * 1024 * 1024) {
          showToast('Ảnh vượt quá 4 MB. Vui lòng chọn ảnh nhẹ hơn.');
          return;
        }
        collectExerciseFromDom();
        const sec = (ex.sections || []).find(function (s) { return s.section_id === secId; });
        if (!sec || !sec.data) return;
        const reader = new FileReader();
        reader.onload = function () {
          sec.data.image_url = String(reader.result || '');
          savePracticeDraftLocally(ex);
          renderTeacherPracticeTab();
          showToast('Đã gắn ảnh vào phần câu hỏi. Nhớ bấm "Lưu đề nhanh" để lưu thay đổi.');
        };
        reader.readAsDataURL(file);
      });
    });

    document.querySelectorAll('[data-sec-img-clear]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const secId = btn.getAttribute('data-sec-img-clear');
        collectExerciseFromDom();
        const sec = (ex.sections || []).find(function (s) { return s.section_id === secId; });
        if (!sec || !sec.data) return;
        sec.data.image_url = '';
        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
        showToast('Đã xóa ảnh khỏi phần câu hỏi.');
      });
    });
  }

  function findPracticeSubmission(exerciseId, studentId) {
    const targetExId = String(exerciseId || '').trim();
    const targetStuId = String(studentId || '').trim().toUpperCase();
    return (state.practiceSubmissions || []).find(function (s) {
      return (
        String((s && s.exercise_id) || '').trim() === targetExId &&
        String((s && s.student_id) || '').trim().toUpperCase() === targetStuId
      );
    }) || null;
  }

  function hasPendingManualTranslation(ex, sub) {
    if (!ex || !sub) return false;
    let pending = false;
    (ex.sections || []).forEach(function (sec) {
      if (sec.type === 'translation' || sec.type === 'short_answer') {
        ((sec.data && sec.data.items) || []).forEach(function (item) {
          const hasKey = Array.isArray(item && item.accepted) && item.accepted.length > 0;
          const isManualItem = Boolean(item && (item.mode === 'manual' || (sec.type === 'short_answer' && !hasKey)));
          if (isManualItem) {
            const mg = sub.manual_grades && sub.manual_grades[item.id];
            if (!mg) pending = true;
          }
        });
      }
    });
    return pending;
  }

  function getPracticeRatingMeta(subOrRating, ex) {
    let rawRating = subOrRating;
    let score = 0;
    let maxScore = Number(ex && ex.total_score) || 0;
    if (subOrRating && typeof subOrRating === 'object') {
      rawRating = subOrRating.rating;
      score = Number(subOrRating.total_score || 0) || 0;
      maxScore = Number(subOrRating.max_score || maxScore) || 0;
    }
    const key =
      window.StudySnapStore && typeof window.StudySnapStore.resolvePracticeRatingKey === 'function'
        ? window.StudySnapStore.resolvePracticeRatingKey(rawRating, score, maxScore, ex && ex.thresholds)
        : String(rawRating || '').trim();

    if (key === 'good') {
      return { key: 'good', label: 'Khá', badgeClass: 'status-submitted', icon: ICONS.check };
    }
    if (key === 'needs_review') {
      return { key: 'needs_review', label: 'Cần ôn', badgeClass: 'status-missing', icon: ICONS.alert };
    }
    return { key: 'very_good', label: 'Rất tốt', badgeClass: 'status-graded', icon: ICONS.check };
  }

  function getPracticeExerciseDeliveriesForClass(ex, targetClass) {
    if (!ex || !ex.exercise_id) return [];
    const active = getExerciseDeliveries(ex.exercise_id).active;
    if (!targetClass || targetClass === 'all') return active;
    const targetLower = String(targetClass).trim().toLowerCase();
    return active.filter(function (asg) {
      const clsLower = String(asg.class_name || '').trim().toLowerCase();
      return clsLower === 'all' || clsLower === targetLower;
    });
  }

  function isPracticeExerciseAssignedToStudent(ex, student) {
    if (!ex || !ex.exercise_id || !student) return false;
    const sClass = String(student.class_name || '').trim().toLowerCase();
    const active = getExerciseDeliveries(ex.exercise_id).active;
    return active.some(function (asg) {
      const clsLower = String(asg.class_name || '').trim().toLowerCase();
      if (!clsLower || clsLower === 'unassigned') return false;
      if (clsLower === 'all') return true;
      return Boolean(sClass && clsLower === sClass);
    });
  }

  function computePracticeProgressSnapshot() {
    const availableClasses = getAvailableClasses();
    let selectedClass = String(ui.practiceProgressClass || 'all').trim() || 'all';
    if (selectedClass !== 'all' && availableClasses.indexOf(selectedClass) === -1) {
      selectedClass = 'all';
      ui.practiceProgressClass = 'all';
    }

    const scope = ui.practiceProgressScope === 'all' ? 'all' : 'assigned';
    const filter = ui.practiceProgressFilter || 'all';
    const searchQuery = String(ui.practiceProgressSearch || '').trim().toLowerCase();

    const allStudents = Array.isArray(state.students) ? state.students : [];
    const classStudents = selectedClass === 'all'
      ? allStudents
      : allStudents.filter(function (st) {
          return String(st.class_name || '').trim() === selectedClass;
        });

    const allExercises = sortPracticeExercisesNaturally(Array.isArray(state.practiceExercises) ? state.practiceExercises : []);
    const exercises = scope === 'all'
      ? allExercises
      : allExercises.filter(function (ex) {
          if (getPracticeExerciseDeliveriesForClass(ex, selectedClass).length > 0) return true;
          return classStudents.some(function (st) {
            return Boolean(findPracticeSubmission(ex.exercise_id, st.student_id));
          });
        });

    const exStats = {};
    exercises.forEach(function (ex) {
      exStats[ex.exercise_id] = {
        expectedCount: 0,
        doneCount: 0,
        pendingManualCount: 0,
        pctSum: 0,
        pctCount: 0,
        avgPct: null
      };
    });

    let totalExpected = 0;
    let totalDone = 0;
    let totalMissing = 0;
    let totalPendingManual = 0;
    let overallPctSum = 0;
    let overallPctCount = 0;

    const studentRows = classStudents.map(function (st) {
      let expected = 0;
      let done = 0;
      let missing = 0;
      let pendingManualCount = 0;
      let pctSum = 0;
      let pctCount = 0;
      let scoreSum = 0;
      let maxSum = 0;
      const cells = {};

      exercises.forEach(function (ex) {
        const sub = findPracticeSubmission(ex.exercise_id, st.student_id);
        const assigned = isPracticeExerciseAssignedToStudent(ex, st);
        const applicable = assigned || Boolean(sub);
        let status = 'unassigned';
        let pendingManual = false;

        if (applicable) {
          expected++;
          totalExpected++;
          exStats[ex.exercise_id].expectedCount++;

          if (sub) {
            done++;
            totalDone++;
            exStats[ex.exercise_id].doneCount++;
            pendingManual = hasPendingManualTranslation(ex, sub);
            if (pendingManual) {
              pendingManualCount++;
              totalPendingManual++;
              exStats[ex.exercise_id].pendingManualCount++;
            }
            status = pendingManual ? 'pending_manual' : 'done';

            const scoreVal = Number(sub.total_score || 0) || 0;
            const maxVal = Number(sub.max_score || ex.total_score || 0) || 0;
            scoreSum += scoreVal;
            maxSum += maxVal;
            if (maxVal > 0) {
              const pct = (scoreVal / maxVal) * 100;
              pctSum += pct;
              pctCount++;
              overallPctSum += pct;
              overallPctCount++;
              exStats[ex.exercise_id].pctSum += pct;
              exStats[ex.exercise_id].pctCount++;
            }
          } else {
            missing++;
            totalMissing++;
            status = 'missing';
          }
        }

        cells[ex.exercise_id] = {
          status: status,
          assigned: assigned,
          applicable: applicable,
          sub: sub,
          pendingManual: pendingManual
        };
      });

      const completionPct = expected > 0 ? Math.round((done / expected) * 100) : 0;
      const avgPct = pctCount > 0 ? Math.round(pctSum / pctCount) : null;

      return {
        student: st,
        expected: expected,
        done: done,
        missing: missing,
        pendingManualCount: pendingManualCount,
        completionPct: completionPct,
        avgPct: avgPct,
        scoreSum: scoreSum,
        maxSum: maxSum,
        cells: cells
      };
    });

    exercises.forEach(function (ex) {
      const stat = exStats[ex.exercise_id];
      stat.avgPct = stat.pctCount > 0 ? Math.round(stat.pctSum / stat.pctCount) : null;
    });

    const exById = {};
    exercises.forEach(function (ex) {
      exById[ex.exercise_id] = ex;
    });

    const rawFilteredRows = studentRows.filter(function (row) {
      if (searchQuery) {
        const hay = (
          String(row.student.full_name || '') + ' ' +
          String(row.student.student_id || '') + ' ' +
          String(row.student.username || '') + ' ' +
          String(row.student.class_name || '')
        ).toLowerCase();
        if (hay.indexOf(searchQuery) === -1) return false;
      }
      if (filter === 'missing') return row.missing > 0;
      if (filter === 'pending') return row.pendingManualCount > 0;
      if (filter === 'completed') return row.expected > 0 && row.missing === 0;
      return true;
    });

    const sortKey = String(ui.practiceProgressSort || 'default');
    const filteredRows = sortMatrixEntries(rawFilteredRows, sortKey, {
      getName: function (r) { return r && r.student ? r.student.full_name : ''; },
      getAvg: function (r) { return r ? r.avgPct : null; },
      getDone: function (r) { return r ? r.done : 0; },
      getExpected: function (r) { return r ? r.expected : 0; },
      getMissing: function (r) { return r ? r.missing : 0; },
      getItemScore: function (r, exId) {
        const cell = r && r.cells ? r.cells[exId] : null;
        if (!cell || !cell.applicable || !cell.sub) return null;
        const scoreVal = Number(cell.sub.total_score || 0) || 0;
        const exObj = exById[exId];
        const maxVal = Number(cell.sub.max_score || (exObj ? exObj.total_score : 0) || 0) || 0;
        return maxVal > 0 ? (scoreVal / maxVal) * 100 : scoreVal;
      }
    });

    const overallCompletionPct = totalExpected > 0 ? Math.round((totalDone / totalExpected) * 100) : 0;
    const overallAvgPct = overallPctCount > 0 ? Math.round(overallPctSum / overallPctCount) : null;

    return {
      selectedClass: selectedClass,
      scope: scope,
      filter: filter,
      sortKey: sortKey,
      searchQuery: searchQuery,
      allStudents: allStudents,
      classStudents: classStudents,
      allExercises: allExercises,
      exercises: exercises,
      exStats: exStats,
      studentRows: studentRows,
      filteredRows: filteredRows,
      totalExpected: totalExpected,
      totalDone: totalDone,
      totalMissing: totalMissing,
      totalPendingManual: totalPendingManual,
      overallCompletionPct: overallCompletionPct,
      overallAvgPct: overallAvgPct
    };
  }

  function renderPracticeProgressMatrix() {
    const snap = computePracticeProgressSnapshot();

    const sortSelectEl = document.getElementById('practice-progress-sort');
    if (sortSelectEl) {
      sortSelectEl.value = snap.sortKey;
    }

    const pillEl = document.getElementById('teacher-practice-progress-pill');
    if (pillEl) {
      pillEl.textContent = snap.totalExpected > 0
        ? (snap.totalDone + '/' + snap.totalExpected)
        : (snap.classStudents.length + ' HS');
    }

    const classFilterEl = document.getElementById('practice-progress-class-filter');
    if (classFilterEl) {
      const prevVal = snap.selectedClass;
      renderClassAssignOptions(classFilterEl, false);
      classFilterEl.value = prevVal;
    }

    const scopeFilterEl = document.getElementById('practice-progress-scope-filter');
    if (scopeFilterEl) {
      scopeFilterEl.value = snap.scope;
    }

    document.querySelectorAll('[data-practice-matrix-filter]').forEach(function (pill) {
      const val = pill.getAttribute('data-practice-matrix-filter');
      pill.classList.toggle('is-active', val === snap.filter);
    });

    const statStudents = document.getElementById('prac-stat-students');
    const statCompleted = document.getElementById('prac-stat-completed');
    const statMissing = document.getElementById('prac-stat-missing');
    const statAvg = document.getElementById('prac-stat-avg');
    const statPendingNote = document.getElementById('prac-stat-pending-note');
    const matrixBadge = document.getElementById('prac-progress-matrix-badge');

    if (statStudents) statStudents.textContent = snap.classStudents.length + ' học sinh';
    if (statCompleted) {
      statCompleted.textContent = snap.totalDone + '/' + snap.totalExpected + ' (' + snap.overallCompletionPct + '%)';
    }
    if (statMissing) statMissing.textContent = String(snap.totalMissing);
    if (statAvg) statAvg.textContent = snap.overallAvgPct !== null ? (snap.overallAvgPct + '%') : '—';
    if (statPendingNote) {
      statPendingNote.textContent = snap.totalPendingManual > 0
        ? ('Điểm TB • ' + snap.totalPendingManual + ' bài chờ chấm Dịch')
        : 'Điểm TB trung bình các bài đã nộp';
    }
    if (matrixBadge) {
      matrixBadge.textContent = snap.filteredRows.length + ' HS × ' + snap.exercises.length + ' bài';
    }

    const thead = document.getElementById('practice-matrix-thead');
    const tbody = document.getElementById('practice-matrix-tbody');
    if (!thead || !tbody) return;

    thead.innerHTML =
      '<tr>' +
        '<th>' + buildSortHeaderButtonHtml('Học sinh', 'name', snap.sortKey, 'data-prac-sort-col', false) + '</th>' +
        snap.exercises.map(function (ex) {
          const st = snap.exStats[ex.exercise_id] || { doneCount: 0, expectedCount: 0, avgPct: null };
          const deliveries = getPracticeExerciseDeliveriesForClass(ex, snap.selectedClass);
          const deliveryLabel = deliveries.length > 0
            ? (deliveries.some(function (d) { return String(d.class_name || '').toLowerCase() === 'all'; })
              ? 'Tất cả lớp'
              : deliveries.map(function (d) { return d.class_name; }).join(', '))
            : (st.doneCount > 0 ? 'Đã đóng giao' : 'Chưa giao lớp');
          return (
            '<th>' +
              '<button type="button" class="practice-matrix-col-btn" data-jump-practice-ex="' + escapeHtml(ex.exercise_id) + '" title="Bấm để mở đề luyện tập này">' +
                '<span style="font-size:0.75rem;color:var(--pink-contrast);">' +
                  escapeHtml(ex.lesson_tag || 'Bài học') + ' • ' + escapeHtml(deliveryLabel) +
                '</span>' +
                '<span>' + escapeHtml(ex.title || 'Bài luyện tập') + '</span>' +
              '</button>' +
              '<div class="practice-matrix-col-meta tabular-nums">' +
                'Đã làm: ' + st.doneCount + '/' + st.expectedCount + ' HS' +
                (st.avgPct !== null ? (' • TB: ' + st.avgPct + '%') : '') +
                (ex.total_score ? (' • Tối đa ' + ex.total_score + 'đ') : '') +
              '</div>' +
              '<div>' + buildSortHeaderButtonHtml('Xếp điểm', 'ex:' + ex.exercise_id, snap.sortKey, 'data-prac-sort-col', true) + '</div>' +
            '</th>'
          );
        }).join('') +
        '<th>' + buildSortHeaderButtonHtml('Tổng kết tiến độ', 'progress', snap.sortKey, 'data-prac-sort-col', false) + '</th>' +
      '</tr>';

    const colSpan = snap.exercises.length + 2;

    if (snap.classStudents.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="' + colSpan + '" style="text-align:center;padding:28px;color:var(--color-muted-foreground);">' +
          'Chưa có học sinh nào trong lớp đang chọn. Hãy chuyển sang Tab <strong>4. Quản Lý Lớp &amp; Học Sinh</strong> để thêm học sinh.' +
        '</td></tr>';
      return;
    }

    if (snap.exercises.length === 0) {
      const hintBody = snap.allExercises.length > 0
        ? 'Chưa có bài luyện tập cuối buổi nào được giao cho lớp đang chọn. ' +
          '<button type="button" class="btn btn-outline btn-sm" data-practice-show-all="1" style="margin-left:8px;">Hiển thị tất cả ' + snap.allExercises.length + ' bài trong kho</button>'
        : 'Chưa có bài luyện tập cuối buổi nào trong hệ thống. Bấm <strong>"Quay lại Soạn câu hỏi"</strong> để tạo bài tập đầu tiên.';
      tbody.innerHTML =
        '<tr><td colspan="' + colSpan + '" style="text-align:center;padding:28px;color:var(--color-muted-foreground);">' +
          hintBody +
        '</td></tr>';
      return;
    }

    if (snap.filteredRows.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="' + colSpan + '" style="text-align:center;padding:28px;color:var(--color-muted-foreground);">' +
          'Không có học sinh nào khớp với bộ lọc hoặc từ khóa tìm kiếm hiện tại. ' +
          '<button type="button" class="btn btn-outline btn-sm" data-practice-reset-filter="1" style="margin-left:8px;">Hiển thị tất cả</button>' +
        '</td></tr>';
      return;
    }

    tbody.innerHTML = snap.filteredRows.map(function (row) {
      const st = row.student;
      const cellsHtml = snap.exercises.map(function (ex) {
        const cell = row.cells[ex.exercise_id];
        if (!cell || cell.status === 'unassigned') {
          return (
            '<td>' +
              '<div class="practice-matrix-cell">' +
                '<span class="status-badge status-unassigned">Chưa giao cho lớp</span>' +
              '</div>' +
            '</td>'
          );
        }

        if (cell.status === 'missing' || !cell.sub) {
          return (
            '<td>' +
              '<div class="practice-matrix-cell">' +
                '<div>' +
                  '<span class="status-badge status-missing">' + ICONS.alert + '<span>Chưa làm bài</span></span>' +
                '</div>' +
                '<div class="practice-matrix-meta-time">Chưa có bài nộp</div>' +
              '</div>' +
            '</td>'
          );
        }

        const sub = cell.sub;
        const maxScore = Number(sub.max_score || ex.total_score || 0) || 0;
        const score = Number(sub.total_score || 0) || 0;
        const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : null;
        const ratingMeta = getPracticeRatingMeta(sub, ex);
        const btnLabel = cell.pendingManual ? 'Chấm câu Dịch' : 'Xem &amp; sửa điểm';
        const btnClass = cell.pendingManual ? 'btn-primary' : 'btn-outline';

        return (
          '<td>' +
            '<div class="practice-matrix-cell">' +
              '<div class="practice-matrix-score-line">' +
                '<span class="practice-matrix-score-val tabular-nums">' +
                  score + (maxScore > 0 ? ('/' + maxScore) : '') + ' đ' +
                  (pct !== null ? (' <small style="font-weight:700;color:var(--color-muted-foreground);">(' + pct + '%)</small>') : '') +
                '</span>' +
                '<span class="status-badge ' + ratingMeta.badgeClass + '">' + ratingMeta.icon + '<span>' + ratingMeta.label + '</span></span>' +
              '</div>' +
              (cell.pendingManual
                ? '<div><span class="status-badge status-submitted">' + ICONS.clock + '<span>Chờ chấm câu Dịch</span></span></div>'
                : '') +
              '<div class="practice-matrix-meta-time tabular-nums">' +
                (sub.submitted_at ? ('Nộp lúc ' + escapeHtml(sub.submitted_at)) : 'Đã hoàn thành') +
              '</div>' +
              '<div>' +
                '<button type="button" class="btn ' + btnClass + ' btn-sm" data-open-manual-sub="' + escapeHtml(sub.submission_id) + '">' +
                  btnLabel +
                '</button>' +
              '</div>' +
            '</div>' +
          '</td>'
        );
      }).join('');

      const allDone = row.expected > 0 && row.missing === 0;
      const summaryBadgeClass = allDone
        ? 'status-graded'
        : (row.done > 0 ? 'status-submitted' : 'status-missing');
      const summaryIcon = allDone ? ICONS.check : (row.done > 0 ? ICONS.clock : ICONS.alert);

      return (
        '<tr>' +
          '<td>' +
            '<div class="student-cell-info">' +
              '<span class="student-avatar">' + escapeHtml(st.avatar_initials || 'HS') + '</span>' +
              '<div>' +
                '<div style="font-weight:700;color:var(--color-foreground);">' + escapeHtml(st.full_name) + '</div>' +
                '<div class="tabular-nums" style="font-size:0.8125rem;color:var(--color-muted-foreground);">' +
                  escapeHtml(st.class_name || 'Chưa phân lớp') + ' • TK: ' + escapeHtml(st.username || String(st.student_id || '').toLowerCase()) +
                '</div>' +
              '</div>' +
            '</div>' +
          '</td>' +
          cellsHtml +
          '<td>' +
            '<div class="practice-matrix-cell" style="min-width:168px;">' +
              '<div>' +
                '<span class="status-badge ' + summaryBadgeClass + ' tabular-nums">' +
                  summaryIcon +
                  '<span>Hoàn thành ' + row.done + '/' + row.expected + ' bài</span>' +
                '</span>' +
              '</div>' +
              '<div class="practice-progress-bar" aria-hidden="true">' +
                '<div class="practice-progress-fill" style="width:' + row.completionPct + '%;"></div>' +
              '</div>' +
              '<div class="practice-matrix-meta-time tabular-nums">' +
                (row.avgPct !== null ? ('TB đạt ' + row.avgPct + '% (' + row.scoreSum + '/' + row.maxSum + 'đ)') : 'Chưa có điểm bài nào') +
              '</div>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function exportPracticeProgressToCsv() {
    const snap = computePracticeProgressSnapshot();
    if (snap.filteredRows.length === 0) {
      showToast('Chưa có dữ liệu học sinh phù hợp để xuất báo cáo tiến độ!');
      return;
    }

    const headers = ['Mã HS', 'Họ và tên', 'Lớp học'];
    snap.exercises.forEach(function (ex) {
      const colPrefix = (ex.lesson_tag ? '[' + ex.lesson_tag + '] ' : '') + (ex.title || ex.exercise_id);
      headers.push(colPrefix + ' - Điểm');
      headers.push(colPrefix + ' - Xếp loại');
      headers.push(colPrefix + ' - Trạng thái');
    });
    headers.push('Số bài hoàn thành', 'Tổng bài được giao', 'Tỷ lệ hoàn thành (%)', 'Điểm TB (%)');

    const rows = [headers];
    snap.filteredRows.forEach(function (row) {
      const st = row.student;
      const line = [st.student_id || '', st.full_name || '', st.class_name || ''];
      snap.exercises.forEach(function (ex) {
        const cell = row.cells[ex.exercise_id];
        if (!cell || cell.status === 'unassigned') {
          line.push('', '', 'Chưa giao cho lớp');
          return;
        }
        if (cell.status === 'missing' || !cell.sub) {
          line.push('', '', 'Chưa làm bài');
          return;
        }
        const sub = cell.sub;
        const maxScore = sub.max_score || ex.total_score || 0;
        const ratingLabel = getPracticeRatingMeta(sub, ex).label;
        const statusLabel = cell.pendingManual ? 'Chờ chấm câu Dịch' : 'Đã hoàn thành';
        line.push(String(sub.total_score || 0) + (maxScore ? '/' + maxScore : ''), ratingLabel, statusLabel);
      });
      line.push(
        String(row.done),
        String(row.expected),
        String(row.completionPct) + '%',
        row.avgPct !== null ? (String(row.avgPct) + '%') : '—'
      );
      rows.push(line);
    });

    const csvContent =
      '\uFEFF' +
      rows.map(function (r) {
        return r.map(function (cell) {
          return '"' + String(cell === null || cell === undefined ? '' : cell).replace(/"/g, '""') + '"';
        }).join(',');
      }).join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    const classSlug = snap.selectedClass === 'all' ? 'TatCaLop' : slugifyLessonId(snap.selectedClass);
    link.download = 'StudySnap_Tong_Hop_Tien_Do_Luyen_Tap_' + classSlug + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Đã xuất file Excel (CSV) tổng hợp tiến độ bài luyện tập cuối buổi!');
  }

  function renderTeacherPracticeSubmissions(ex) {
    const tbody = document.getElementById('teacher-practice-submissions-tbody');
    const countBadge = document.getElementById('teacher-practice-sub-count');
    const missingBarText = document.getElementById('practice-single-ex-missing-text');
    if (!tbody) return;

    const subs = (state.practiceSubmissions || []).filter(function (s) {
      return ex && s.exercise_id === ex.exercise_id;
    });

    if (countBadge) {
      countBadge.textContent = subs.length + ' bài nộp';
    }

    if (missingBarText && ex) {
      const targetedStudents = (state.students || []).filter(function (st) {
        return isPracticeExerciseAssignedToStudent(ex, st);
      });
      if (targetedStudents.length === 0) {
        missingBarText.innerHTML =
          'Đề này hiện <strong>chưa giao cho lớp nào</strong> (đang có <span class="tabular-nums">' + subs.length + '</span> bài nộp).';
      } else {
        const subIdSet = {};
        subs.forEach(function (s) { subIdSet[String(s.student_id || '')] = true; });
        const missingStudents = targetedStudents.filter(function (st) {
          return !subIdSet[String(st.student_id || '')];
        });
        const doneTargeted = targetedStudents.length - missingStudents.length;
        if (missingStudents.length === 0) {
          missingBarText.innerHTML =
            '<strong>Tiến độ lớp được giao:</strong> Đã hoàn thành <strong class="tabular-nums">' +
            doneTargeted + '/' + targetedStudents.length + ' HS (100%)</strong>.';
        } else {
          const previewNames = missingStudents.slice(0, 5).map(function (st) {
            return escapeHtml(st.full_name);
          }).join(', ');
          const extraCount = missingStudents.length > 5 ? (' và ' + (missingStudents.length - 5) + ' bạn khác') : '';
          missingBarText.innerHTML =
            '<strong>Tiến độ lớp được giao:</strong> Đã làm <strong class="tabular-nums">' +
            doneTargeted + '/' + targetedStudents.length + ' HS</strong> • ' +
            '<span style="color:var(--color-destructive);font-weight:700;">Chưa làm (' + missingStudents.length + '):</span> ' +
            previewNames + extraCount + '.';
        }
      }
    }

    if (subs.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--color-muted-foreground);">' +
        'Chưa có học sinh nào nộp bài tập này. Học sinh có thể làm trực tiếp tại Cổng Học sinh (Tab 1).' +
        '</td></tr>';
      return;
    }

    tbody.innerHTML = subs
      .map(function (sub) {
        const student = findStudent(sub.student_id);
        const studentName = student ? student.full_name : sub.student_name;
        const totalScore = sub.total_score || 0;
        const maxScore = sub.max_score || ex.total_score || 35;

        const ratingMeta = getPracticeRatingMeta(sub, ex);
        const ratingBadge = '<span class="status-badge ' + ratingMeta.badgeClass + '">' +
          ratingMeta.icon + '<span>' + ratingMeta.label + '</span></span>';

        const secScores = sub.section_scores || {};
        const breakdownStr = (ex.sections || [])
          .map(function (sec, idx) {
            const sc = secScores[sec.section_id] !== undefined ? secScores[sec.section_id] : 0;
            return 'P' + (sec.section_num || idx + 1) + ': ' + sc + '/' + sec.max_score;
          })
          .join(' • ');

        const hasPendingManual = hasPendingManualTranslation(ex, sub);

        const statusBadge = hasPendingManual
          ? '<span class="status-badge status-submitted">Chờ chấm câu Dịch</span>'
          : '<span class="status-badge status-graded">Đã chấm xong</span>';

        const actionBtnText = hasPendingManual ? 'Chấm câu Dịch' : 'Xem &amp; Sửa điểm';
        const actionBtnClass = hasPendingManual ? 'btn-primary' : 'btn-outline';

        return (
          '<tr>' +
          '<td>' +
          '<div style="font-weight:700;color:var(--color-foreground);">' +
          escapeHtml(studentName) +
          '</div>' +
          '<div class="tabular-nums" style="font-size:0.8125rem;color:var(--color-muted-foreground);">' +
          escapeHtml(sub.student_id) +
          ' • ' +
          escapeHtml(sub.submitted_at) +
          '</div>' +
          '</td>' +
          '<td class="tabular-nums" style="font-weight:700;font-size:1.125rem;color:var(--color-primary-deep);">' +
          totalScore +
          '/' +
          maxScore +
          ' đ' +
          '</td>' +
          '<td>' +
          ratingBadge +
          '</td>' +
          '<td class="tabular-nums" style="font-size:0.8125rem;color:var(--color-foreground);">' +
          escapeHtml(breakdownStr) +
          '</td>' +
          '<td>' +
          statusBadge +
          '</td>' +
          '<td>' +
          '<button type="button" class="btn ' +
          actionBtnClass +
          ' btn-sm" data-open-manual-sub="' +
          escapeHtml(sub.submission_id) +
          '">' +
          actionBtnText +
          '</button>' +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    tbody.querySelectorAll('[data-open-manual-sub]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const subId = btn.getAttribute('data-open-manual-sub');
        openManualGradingModal(subId);
      });
    });
  }

  function getTeacherPracticeItemPoints(item) {
    const p = Number(item && item.points);
    return Number.isFinite(p) && p > 0 ? p : 1;
  }

  function formatTeacherPracticePts(pts) {
    const n = Math.round(Number(pts || 0) * 100) / 100;
    return Number.isInteger(n) ? String(n) : String(n);
  }

  function hasManualItemsInSection(sec) {
    if (!sec || (sec.type !== 'translation' && sec.type !== 'short_answer')) return false;
    return ((sec.data && sec.data.items) || []).some(function (it) {
      const hasKey = Array.isArray(it && it.accepted) && it.accepted.length > 0;
      return Boolean(it && (it.mode === 'manual' || (sec.type === 'short_answer' && !hasKey)));
    });
  }

  function renderTeacherSectionReviewHtml(sec, sub) {
    const studentAns = (sub && sub.answers && sub.answers[sec.section_id]) || {};
    const manualGrades = (sub && sub.manual_grades) || {};
    const secScores = (sub && sub.section_scores) || {};
    const currentSecScore = secScores[sec.section_id] !== undefined ? Number(secScores[sec.section_id]) : 0;
    const isManualSec = hasManualItemsInSection(sec);

    let itemsHtml = '';

    if (sec.type === 'matching') {
      const leftItems = (sec.data && sec.data.left) || [];
      const rightItems = (sec.data && sec.data.right) || [];
      const answerKey = (sec.data && sec.data.answer) || {};
      itemsHtml = leftItems.map(function (l, idx) {
        const userKey = studentAns[String(l.id)] || '';
        const expectedKey = answerKey[String(l.id)] || '';
        const userRight = rightItems.find(function (r) { return String(r.id) === String(userKey); });
        const expRight = rightItems.find(function (r) { return String(r.id) === String(expectedKey); });
        const isCorrect = Boolean(userKey && String(userKey) === String(expectedKey));
        return (
          '<div class="trans-item-card ' + (isCorrect ? 'is-correct' : 'is-wrong') + '" style="padding:10px 12px;border-radius:var(--radius-md);margin-bottom:8px;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
              '<div style="font-weight:700;color:var(--ink);">' +
                (idx + 1) + '. ' + escapeHtml(l.hanzi || '') +
                (l.pinyin ? ' <span style="font-weight:500;color:var(--color-muted-foreground);">(' + escapeHtml(l.pinyin) + ')</span>' : '') +
              '</div>' +
              '<span class="status-badge ' + (isCorrect ? 'status-graded' : 'status-missing') + '">' +
                (isCorrect ? ICONS.check + '<span>Đúng (+1đ)</span>' : ICONS.alert + '<span>Sai</span>') +
              '</span>' +
            '</div>' +
            '<div style="font-size:0.875rem;margin-top:4px;color:var(--color-foreground);">' +
              'HS nối: <strong>' + escapeHtml(userRight ? userRight.text : 'Chưa nối') + '</strong>' +
              (!isCorrect ? (' • Đáp án đúng: <strong style="color:var(--color-success-text);">' + escapeHtml(expRight ? expRight.text : expectedKey) + '</strong>') : '') +
            '</div>' +
          '</div>'
        );
      }).join('');
    } else if (sec.type === 'multiple_choice' || sec.type === 'listening_mc') {
      const items = (sec.data && sec.data.items) || [];
      const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
      const passageText = sec.type === 'multiple_choice' && sec.data && sec.data.passage ? String(sec.data.passage).trim() : '';
      const passageReviewHtml = passageText
        ? '<div class="practice-passage-box" style="margin-bottom:10px;"><div class="practice-passage-label">Đoạn văn đọc hiểu</div><div class="practice-passage-text">' + escapeHtml(passageText) + '</div></div>'
        : '';
      itemsHtml = passageReviewHtml + items.map(function (item, idx) {
        const options = item.options || [];
        const rawVal = studentAns[item.id];
        const hasAns = rawVal !== undefined && rawVal !== null && rawVal !== '';
        const userIdx = hasAns ? Number(rawVal) : -1;
        const correctIdx = Number(item.correctIndex || 0);
        const isCorrect = hasAns && userIdx === correctIdx;
        const userLabel = (userIdx >= 0 && options[userIdx] !== undefined)
          ? ((letters[userIdx] || userIdx) + '. ' + options[userIdx])
          : 'Chưa chọn';
        const correctLabel = (correctIdx >= 0 && options[correctIdx] !== undefined)
          ? ((letters[correctIdx] || correctIdx) + '. ' + options[correctIdx])
          : '—';
        return (
          '<div class="trans-item-card ' + (isCorrect ? 'is-correct' : 'is-wrong') + '" style="padding:10px 12px;border-radius:var(--radius-md);margin-bottom:8px;">' +
            '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">' +
              '<div style="font-weight:700;color:var(--ink);">Câu ' + (idx + 1) + ': ' + escapeHtml(item.prompt || '(Câu nghe hiểu)') + '</div>' +
              '<span class="status-badge ' + (isCorrect ? 'status-graded' : 'status-missing') + '">' +
                (isCorrect ? ICONS.check + '<span>Đúng</span>' : ICONS.alert + '<span>Sai</span>') +
              '</span>' +
            '</div>' +
            '<div style="font-size:0.875rem;margin-top:4px;color:var(--color-foreground);">' +
              'HS chọn: <strong>' + escapeHtml(userLabel) + '</strong>' +
              (!isCorrect ? (' • Đáp án đúng: <strong style="color:var(--color-success-text);">' + escapeHtml(correctLabel) + '</strong>') : '') +
            '</div>' +
          '</div>'
        );
      }).join('');
    } else if (sec.type === 'fill_blank_wordbank') {
      const items = (sec.data && sec.data.items) || [];
      itemsHtml = items.map(function (item, idx) {
        const userVal = studentAns[item.id] || '';
        const isCorrect = window.StudySnapStore.isAnswerMatch(userVal, [item.answer]);
        const blankPrompt = String(item.text || item.prompt || '').replace(/____+/g, '[' + (userVal || '___') + ']');
        return (
          '<div class="trans-item-card ' + (isCorrect ? 'is-correct' : 'is-wrong') + '" style="padding:10px 12px;border-radius:var(--radius-md);margin-bottom:8px;">' +
            '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">' +
              '<div style="font-weight:700;color:var(--ink);">Câu ' + (idx + 1) + ': ' + escapeHtml(blankPrompt) + '</div>' +
              '<span class="status-badge ' + (isCorrect ? 'status-graded' : 'status-missing') + '">' +
                (isCorrect ? ICONS.check + '<span>Đúng (+1đ)</span>' : ICONS.alert + '<span>Sai</span>') +
              '</span>' +
            '</div>' +
            '<div style="font-size:0.875rem;margin-top:4px;color:var(--color-foreground);">' +
              'HS điền: <strong>' + escapeHtml(userVal || 'Chưa điền') + '</strong>' +
              (!isCorrect ? (' • Đáp án đúng: <strong style="color:var(--color-success-text);">' + escapeHtml(item.answer || '') + '</strong>') : '') +
            '</div>' +
          '</div>'
        );
      }).join('');
    } else if (sec.type === 'error_correction') {
      const items = (sec.data && sec.data.items) || [];
      itemsHtml = items.map(function (item, idx) {
        const userVal = studentAns[item.id] || '';
        const itemPts = getTeacherPracticeItemPoints(item);
        const isCorrect = window.StudySnapStore.isAnswerMatch(userVal, item.accepted || []);
        return (
          '<div class="trans-item-card ' + (isCorrect ? 'is-correct' : 'is-wrong') + '" style="padding:10px 12px;border-radius:var(--radius-md);margin-bottom:8px;">' +
            '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">' +
              '<div style="font-weight:700;color:var(--ink);">Câu ' + (idx + 1) + (item.situation ? (' — ' + escapeHtml(item.situation)) : '') + '</div>' +
              '<span class="status-badge ' + (isCorrect ? 'status-graded' : 'status-missing') + '">' +
                (isCorrect ? ICONS.check + '<span>Đúng (+' + formatTeacherPracticePts(itemPts) + 'đ)</span>' : ICONS.alert + '<span>Sai</span>') +
              '</span>' +
            '</div>' +
            '<div style="font-size:0.8125rem;color:var(--color-muted-foreground);margin-top:2px;">Câu sai: ' + escapeHtml(item.wrong || '') + '</div>' +
            '<div style="font-size:0.875rem;margin-top:4px;color:var(--color-foreground);">' +
              'HS sửa thành: <strong>' + escapeHtml(userVal || 'Chưa nhập') + '</strong>' +
              (!isCorrect ? (' • Đáp án mẫu: <strong style="color:var(--color-success-text);">' + escapeHtml((item.accepted || []).slice(0, 3).join(' / ')) + '</strong>') : '') +
            '</div>' +
          '</div>'
        );
      }).join('');
    } else if (sec.type === 'translation') {
      const items = (sec.data && sec.data.items) || [];
      itemsHtml = items.map(function (item, idx) {
        const userVal = studentAns[item.id] || '';
        const itemPts = getTeacherPracticeItemPoints(item);
        const ptsLabel = formatTeacherPracticePts(itemPts);
        if (item.mode === 'manual') {
          const mg = manualGrades[item.id] || {};
          const currentScore = mg.score !== undefined ? mg.score : itemPts;
          const currentComment = mg.comment || '';
          return (
            '<div class="trans-item-card is-pending" style="padding:12px;border-radius:var(--radius-md);margin-bottom:8px;">' +
              '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:8px;">' +
                '<div style="font-weight:700;color:var(--color-foreground);font-size:0.9375rem;">' +
                  'Câu Dịch ' + (idx + 1) + ': <span style="font-size:1.125rem;color:var(--color-primary-deep);">' + escapeHtml(item.prompt || '') + '</span>' +
                '</div>' +
                '<span class="status-badge status-submitted" style="font-size:0.75rem;">Chấm thủ công • ' + ptsLabel + 'đ</span>' +
              '</div>' +
              (item.grading_note
                ? '<div style="font-size:0.8125rem;color:var(--color-muted-foreground);margin-bottom:8px;">Gợi ý chấm: ' + escapeHtml(item.grading_note) + '</div>'
                : '') +
              '<div style="background:var(--white);padding:8px 10px;border-radius:var(--radius-sm);margin-bottom:10px;border:1px solid var(--color-border-soft);">' +
                '<div style="font-size:0.75rem;color:var(--color-muted-foreground);font-weight:700;">Bản dịch của học sinh:</div>' +
                '<div style="font-size:0.9375rem;font-weight:700;color:var(--color-foreground);margin-top:2px;">' +
                  (userVal ? escapeHtml(userVal) : '<em style="color:var(--color-destructive);">Chưa nhập câu dịch</em>') +
                '</div>' +
              '</div>' +
              '<div class="form-row-2">' +
                '<div class="form-group" style="margin-bottom:0;">' +
                  '<label class="form-label" style="font-size:0.8125rem;" for="manual-score-' + escapeHtml(item.id) + '">Điểm câu này (0 đến ' + ptsLabel + '):</label>' +
                  '<input type="number" id="manual-score-' + escapeHtml(item.id) + '" class="form-control tabular-nums" min="0" max="' + itemPts + '" step="0.25" value="' + currentScore + '" data-manual-item-score="' + escapeHtml(item.id) + '" required>' +
                '</div>' +
                '<div class="form-group" style="margin-bottom:0;">' +
                  '<label class="form-label" style="font-size:0.8125rem;" for="manual-comment-' + escapeHtml(item.id) + '">Nhận xét cho học sinh:</label>' +
                  '<input type="text" id="manual-comment-' + escapeHtml(item.id) + '" class="form-control" placeholder="Ví dụ: Dịch tự nhiên, đúng ngữ cảnh..." value="' + escapeHtml(currentComment) + '" data-manual-item-comment="' + escapeHtml(item.id) + '">' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }

        const isCorrect = item.mode === 'keywords'
          ? window.StudySnapStore.isKeywordsMatch(userVal, item.required_keywords || [])
          : window.StudySnapStore.isAnswerMatch(userVal, item.accepted || []);
        const expectedHint = item.mode === 'keywords'
          ? ((item.required_keywords || []).join(', '))
          : ((item.accepted || []).slice(0, 3).join(' / '));

        return (
          '<div class="trans-item-card ' + (isCorrect ? 'is-correct' : 'is-wrong') + '" style="padding:10px 12px;border-radius:var(--radius-md);margin-bottom:8px;">' +
            '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">' +
              '<div style="font-weight:700;color:var(--ink);">Câu ' + (idx + 1) + ': ' + escapeHtml(item.prompt || '') + '</div>' +
              '<span class="status-badge ' + (isCorrect ? 'status-graded' : 'status-missing') + '">' +
                (isCorrect ? ICONS.check + '<span>Đúng (+' + ptsLabel + 'đ)</span>' : ICONS.alert + '<span>Sai</span>') +
              '</span>' +
            '</div>' +
            '<div style="font-size:0.875rem;margin-top:4px;color:var(--color-foreground);">' +
              'HS dịch: <strong>' + escapeHtml(userVal || 'Chưa nhập') + '</strong>' +
              (!isCorrect && expectedHint ? (' • Đáp án gợi ý: <strong style="color:var(--color-success-text);">' + escapeHtml(expectedHint) + '</strong>') : '') +
            '</div>' +
          '</div>'
        );
      }).join('');
    } else if (sec.type === 'short_answer') {
      const items = (sec.data && sec.data.items) || [];
      const passageText = sec.data && sec.data.passage ? String(sec.data.passage).trim() : '';
      const passageReviewHtml = passageText
        ? '<div class="practice-passage-box" style="margin-bottom:10px;"><div class="practice-passage-label">Đoạn văn đọc hiểu</div><div class="practice-passage-text">' + escapeHtml(passageText) + '</div></div>'
        : '';
      itemsHtml = passageReviewHtml + items.map(function (item, idx) {
        const userVal = studentAns[item.id] || '';
        const itemPts = getTeacherPracticeItemPoints(item);
        const ptsLabel = formatTeacherPracticePts(itemPts);
        const hasKey = Array.isArray(item.accepted) && item.accepted.length > 0;
        const isManual = item.mode === 'manual' || !hasKey;
        if (isManual) {
          const mg = manualGrades[item.id] || {};
          const currentScore = mg.score !== undefined ? mg.score : itemPts;
          const currentComment = mg.comment || '';
          return (
            '<div class="trans-item-card is-pending" style="padding:12px;border-radius:var(--radius-md);margin-bottom:8px;">' +
              '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:8px;">' +
                '<div style="font-weight:700;color:var(--color-foreground);font-size:0.9375rem;white-space:pre-line;">' +
                  'Câu ' + (idx + 1) + ': <span style="color:var(--color-primary-deep);">' + escapeHtml(item.prompt || '') + '</span>' +
                '</div>' +
                '<span class="status-badge status-submitted" style="font-size:0.75rem;flex-shrink:0;">Chấm thủ công • ' + ptsLabel + 'đ</span>' +
              '</div>' +
              (item.grading_note
                ? '<div style="font-size:0.8125rem;color:var(--color-muted-foreground);margin-bottom:8px;">Gợi ý chấm: ' + escapeHtml(item.grading_note) + '</div>'
                : '') +
              '<div style="background:var(--white);padding:8px 10px;border-radius:var(--radius-sm);margin-bottom:10px;border:1px solid var(--color-border-soft);">' +
                '<div style="font-size:0.75rem;color:var(--color-muted-foreground);font-weight:700;">Câu trả lời của học sinh:</div>' +
                '<div style="font-size:0.9375rem;font-weight:700;color:var(--color-foreground);margin-top:2px;white-space:pre-wrap;">' +
                  (userVal ? escapeHtml(userVal) : '<em style="color:var(--color-destructive);">Chưa nhập câu trả lời</em>') +
                '</div>' +
              '</div>' +
              '<div class="form-row-2">' +
                '<div class="form-group" style="margin-bottom:0;">' +
                  '<label class="form-label" style="font-size:0.8125rem;" for="manual-score-' + escapeHtml(item.id) + '">Điểm câu này (0 đến ' + ptsLabel + '):</label>' +
                  '<input type="number" id="manual-score-' + escapeHtml(item.id) + '" class="form-control tabular-nums" min="0" max="' + itemPts + '" step="0.25" value="' + currentScore + '" data-manual-item-score="' + escapeHtml(item.id) + '" required>' +
                '</div>' +
                '<div class="form-group" style="margin-bottom:0;">' +
                  '<label class="form-label" style="font-size:0.8125rem;" for="manual-comment-' + escapeHtml(item.id) + '">Nhận xét cho học sinh:</label>' +
                  '<input type="text" id="manual-comment-' + escapeHtml(item.id) + '" class="form-control" placeholder="Ví dụ: Đọc chuẩn, viết đúng thanh mẫu..." value="' + escapeHtml(currentComment) + '" data-manual-item-comment="' + escapeHtml(item.id) + '">' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }

        const isCorrect = window.StudySnapStore.isAnswerMatch(userVal, item.accepted || []);
        const expectedHint = (item.accepted || []).slice(0, 3).join(' / ');
        return (
          '<div class="trans-item-card ' + (isCorrect ? 'is-correct' : 'is-wrong') + '" style="padding:10px 12px;border-radius:var(--radius-md);margin-bottom:8px;">' +
            '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">' +
              '<div style="font-weight:700;color:var(--ink);">Câu ' + (idx + 1) + ': ' + escapeHtml(item.prompt || '') + '</div>' +
              '<span class="status-badge ' + (isCorrect ? 'status-graded' : 'status-missing') + '">' +
                (isCorrect ? ICONS.check + '<span>Đúng (+' + ptsLabel + 'đ)</span>' : ICONS.alert + '<span>Sai</span>') +
              '</span>' +
            '</div>' +
            '<div style="font-size:0.875rem;margin-top:4px;color:var(--color-foreground);">' +
              'HS trả lời: <strong>' + escapeHtml(userVal || 'Chưa nhập') + '</strong>' +
              (!isCorrect && expectedHint ? (' • Đáp án chuẩn: <strong style="color:var(--color-success-text);">' + escapeHtml(expectedHint) + '</strong>') : '') +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    const secMax = Number(sec.max_score || 0) || 0;
    const scoreEditorHtml = isManualSec
      ? '<span class="status-badge status-submitted tabular-nums">' + currentSecScore + '/' + secMax + ' đ</span>'
      : '<div style="display:flex;align-items:center;gap:6px;">' +
          '<label for="sec-score-edit-' + escapeHtml(sec.section_id) + '" style="font-size:0.8125rem;font-weight:700;color:var(--color-muted-foreground);">Điểm phần:</label>' +
          '<input type="number" id="sec-score-edit-' + escapeHtml(sec.section_id) + '" class="form-control tabular-nums" style="width:76px;padding:4px 8px;font-weight:700;" min="0" max="' + (secMax || 100) + '" step="0.25" value="' + currentSecScore + '" data-section-score-edit="' + escapeHtml(sec.section_id) + '">' +
          '<span class="tabular-nums" style="font-size:0.875rem;font-weight:700;color:var(--color-muted-foreground);">/ ' + secMax + ' đ</span>' +
        '</div>';

    return (
      '<div class="surface-panel" style="padding:14px;border:1px solid var(--color-border-soft);box-shadow:none;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--color-surface-muted);">' +
          '<div style="font-weight:800;color:var(--ink);font-size:0.9375rem;">' + escapeHtml(sec.title || ('Phần ' + (sec.section_num || ''))) + '</div>' +
          scoreEditorHtml +
        '</div>' +
        (itemsHtml || '<p style="margin:0;font-size:0.875rem;color:var(--color-muted-foreground);">Phần này không có dữ liệu câu hỏi chi tiết.</p>') +
      '</div>'
    );
  }

  function openManualGradingModal(submissionId) {
    const sub = (state.practiceSubmissions || []).find(function (s) {
      return s.submission_id === submissionId;
    });
    if (!sub) return;

    const ex =
      (state.practiceExercises || []).find(function (e) {
        return e.exercise_id === sub.exercise_id;
      }) || getActivePracticeExercise();

    ui.activeGradingSubId = sub.submission_id;

    const student = findStudent(sub.student_id);
    const studentName = student ? student.full_name : sub.student_name;
    const maxScore = Number(sub.max_score || (ex && ex.total_score) || 35) || 35;
    const ratingMeta = getPracticeRatingMeta(sub, ex);

    const hasPendingManual = hasPendingManualTranslation(ex, sub);
    const titleEl = document.getElementById('manual-grading-title');
    if (titleEl) {
      titleEl.textContent = hasPendingManual
        ? 'Chi tiết bài làm & Chấm câu Dịch'
        : 'Chi tiết bài làm & Sửa điểm học sinh';
    }

    const infoEl = document.getElementById('manual-grading-student-info');
    if (infoEl) {
      infoEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:var(--color-surface-muted);padding:10px 14px;border-radius:var(--radius-md);">' +
        '<div><strong>Học sinh:</strong> ' +
        escapeHtml(studentName) +
        ' (' +
        escapeHtml(sub.student_id) +
        ')' +
        (student && student.class_name ? (' • ' + escapeHtml(student.class_name)) : '') +
        ' • Nộp lúc: ' +
        escapeHtml(sub.submitted_at || '') +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
        '<strong>Điểm:</strong> <span class="tabular-nums" style="color:var(--color-primary-deep);font-weight:800;">' +
        (sub.total_score || 0) +
        '/' +
        maxScore +
        ' đ</span>' +
        '<span class="status-badge ' + ratingMeta.badgeClass + '">' + ratingMeta.icon + '<span>' + ratingMeta.label + '</span></span>' +
        '</div>' +
        '</div>';
    }

    const container = document.getElementById('manual-grading-questions-container');
    if (!container) return;

    const sections = (ex && Array.isArray(ex.sections)) ? ex.sections : [];
    if (sections.length === 0) {
      container.innerHTML =
        '<p style="margin:0 auto;color:var(--color-muted-foreground);text-align:center;">Không tìm thấy chi tiết câu hỏi cho bài tập này.</p>';
    } else {
      container.innerHTML = sections.map(function (sec) {
        return renderTeacherSectionReviewHtml(sec, sub);
      }).join('');
    }

    const modal = document.getElementById('modal-manual-grading');
    if (modal) modal.classList.add('is-open', 'is-visible');
  }

  function exportPracticeSubmissionsToCsv() {
    const ex = getActivePracticeExercise();
    if (!ex) return;

    const subs = (state.practiceSubmissions || []).filter(function (s) {
      return s.exercise_id === ex.exercise_id;
    });

    if (subs.length === 0) {
      showToast('Chưa có bài nộp nào để xuất file Excel!');
      return;
    }

    const sections = ex.sections || [];
    const sectionHeaders = sections.map(function (sec, idx) {
      return sec.title || ('Phần ' + (sec.section_num || idx + 1));
    });

    const headers = [
      'Mã Học Sinh',
      'Họ và Tên',
      'Bài Tập',
      'Điểm Tổng',
      'Điểm Tối Đa',
      'Xếp Loại'
    ].concat(sectionHeaders).concat([
      'Thời Gian Nộp',
      'Trạng Thái'
    ]);

    const rows = [headers];
    subs.forEach(function (sub) {
      const student = findStudent(sub.student_id);
      const studentName = student ? student.full_name : sub.student_name;
      const secScores = sub.section_scores || {};
      const secCols = sections.map(function (sec) {
        return secScores[sec.section_id] !== undefined ? secScores[sec.section_id] : 0;
      });

      const ratingText = getPracticeRatingMeta(sub, ex).label;

      rows.push([
        sub.student_id,
        studentName,
        ex.title,
        sub.total_score,
        sub.max_score || ex.total_score || 35,
        ratingText
      ].concat(secCols).concat([
        sub.submitted_at,
        sub.status === 'graded' ? 'Đã chấm' : 'Chờ chấm câu Dịch'
      ]));
    });

    const csvContent =
      '\uFEFF' +
      rows
        .map(function (r) {
          return r
            .map(function (cell) {
              return '"' + String(cell || '').replace(/"/g, '""') + '"';
            })
            .join(',');
        })
        .join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'StudySnap_Diem_Luyen_Tap_' + (ex.exercise_id || 'HSK1') + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Đã xuất file Excel (CSV) điểm bài tập luyện tập!');
  }

  async function handleJsonImport() {
    const textarea = document.getElementById('json-import-textarea');
    if (!textarea) return;
    const raw = textarea.value.trim();
    if (!raw) {
      alert('Vui lòng dán mã JSON bài tập vào ô nhập!');
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      if (!parsed.exercise_id || !parsed.title || !Array.isArray(parsed.sections)) {
        alert(
          'Mã JSON không hợp lệ! Bắt buộc phải có các trường "exercise_id", "title" và mảng "sections".'
        );
        return;
      }

      const submitBtn = document.getElementById('btn-submit-json-import');
      await runWithLoading(submitBtn, 'Đang nhập đề...', async function () {
        await window.StudySnapStore.savePracticeExercise(state, parsed);
      });
      clearPracticeExerciseDirty(parsed.exercise_id);
      ui.selectedPracticeExId = parsed.exercise_id;
      ensurePracticeFilterIncludesExercise(parsed.exercise_id);
      renderTeacherPracticeTab();

      const modal = document.getElementById('modal-json-import');
      if (modal) modal.classList.remove('is-visible');
      showToast('Đã nhập bài tập "' + parsed.title + '" từ JSON thành công!');
    } catch (err) {
      alert('Lỗi cú pháp JSON: ' + err.message);
    }
  }

  async function handleExcelPaste() {
    const ex = getActivePracticeExercise();
    if (!ex) return;
    const typeSelect = document.getElementById('excel-target-section-type');
    const textarea = document.getElementById('excel-paste-textarea');
    if (!typeSelect || !textarea) return;

    const raw = textarea.value.trim();
    if (!raw) {
      alert('Vui lòng dán các dòng dữ liệu từ bảng tính Excel vào ô nhập!');
      return;
    }

    const targetType = typeSelect.value;
    const lines = raw
      .split(/\r?\n/)
      .map(function (l) {
        return l.trim();
      })
      .filter(function (l) {
        return l.length > 0;
      });

    if (lines.length === 0) return;

    let targetSec = (ex.sections || []).find(function (s) {
      return s.type === targetType;
    });
    if (!targetSec) {
      targetSec = {
        section_id: 'sec_' + targetType + '_' + Date.now(),
        section_num: (ex.sections || []).length + 1,
        type: targetType,
        title: 'Phần mới: ' + targetType,
        description: 'Dữ liệu nhập từ Excel',
        max_score: lines.length,
        data: {}
      };
      if (!ex.sections) ex.sections = [];
      ex.sections.push(targetSec);
    }

    if (targetType === 'matching') {
      const left = [];
      const right = [];
      const answer = {};

      lines.forEach(function (line, i) {
        const parts = line.split('\t');
        const hanzi = (parts[0] || '').trim();
        const pinyin = (parts[1] || '').trim();
        const text = (parts[2] || '').trim();
        const leftId = i + 1;
        const rightId = String.fromCharCode(65 + i);

        if (hanzi) {
          left.push({ id: leftId, hanzi: hanzi, pinyin: pinyin });
          right.push({ id: rightId, text: text || hanzi });
          answer[String(leftId)] = rightId;
        }
      });

      targetSec.data = { left: left, right: right, answer: answer };
      targetSec.max_score = left.length;
    } else if (targetType === 'fill_blank_wordbank') {
      const items = [];
      const wordbank = [];

      lines.forEach(function (line, i) {
        const parts = line.split('\t');
        const text = (parts[0] || '').trim();
        const hint = (parts[1] || '').trim();
        const ans = (parts[2] || '').trim();

        if (text && ans) {
          items.push({ id: 'FB_' + (i + 1), text: text, hint: hint, answer: ans });
          if (wordbank.indexOf(ans) === -1) wordbank.push(ans);
        }
      });

      targetSec.data = { wordbank: wordbank, items: items };
      targetSec.max_score = items.length;
    } else if (targetType === 'error_correction') {
      const items = [];

      lines.forEach(function (line, i) {
        const parts = line.split('\t');
        const wrong = (parts[0] || '').trim();
        const situation = (parts[1] || '').trim();
        const acceptedStr = (parts[2] || '').trim();
        const explanation = (parts[3] || '').trim();

        if (wrong) {
          const accepted = acceptedStr
            .split(/[\/,;]/)
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean);
          items.push({
            id: 'ERR_' + (i + 1),
            wrong: wrong,
            situation: situation,
            accepted: accepted.length > 0 ? accepted : [acceptedStr],
            explanation: explanation
          });
        }
      });

      targetSec.data = { items: items };
      targetSec.max_score = items.length;
    }

    let totalScore = 0;
    ex.sections.forEach(function (s) {
      totalScore += s.max_score || 0;
    });
    ex.total_score = totalScore;

    const submitExcelBtn = document.getElementById('btn-submit-excel-paste');
    await runWithLoading(submitExcelBtn, 'Đang lưu dữ liệu...', async function () {
      await window.StudySnapStore.savePracticeExercise(state, ex);
    });
    clearPracticeExerciseDirty(ex.exercise_id);
    renderTeacherPracticeTab();

    const modal = document.getElementById('modal-excel-paste');
    if (modal) modal.classList.remove('is-visible');
    showToast('Đã nạp ' + lines.length + ' câu từ Excel vào dạng bài ' + targetType + '!');
  }

  function bindTeacherPracticeEvents() {
    // 1. Practice Exercise & Lớp / Trình độ filter dropdowns
    const classFilterEl = document.getElementById('teacher-practice-class-filter');
    const levelFilterEl = document.getElementById('teacher-practice-level-filter');
    const resetFilterBtn = document.getElementById('btn-reset-practice-filters');

    if (classFilterEl) {
      classFilterEl.addEventListener('change', function () {
        flushDirtyPracticeBeforeSwitch(getActivePracticeExercise());
        ui.practiceClassFilter = classFilterEl.value || 'all';
        const sortedAll = sortPracticeExercisesNaturally(state.practiceExercises || []);
        let matched = filterPracticeExercises(sortedAll, ui.practiceClassFilter, ui.practiceLevelFilter);
        if (matched.length === 0 && ui.practiceLevelFilter !== 'all') {
          const classOnly = filterPracticeExercises(sortedAll, ui.practiceClassFilter, 'all');
          if (classOnly.length > 0) {
            ui.practiceLevelFilter = 'all';
            matched = classOnly;
          }
        }
        if (matched.length > 0 && !matched.some(function (e) { return e.exercise_id === ui.selectedPracticeExId; })) {
          ui.selectedPracticeExId = matched[0].exercise_id;
        }
        renderTeacherPracticeTab();
      });
    }

    if (levelFilterEl) {
      levelFilterEl.addEventListener('change', function () {
        flushDirtyPracticeBeforeSwitch(getActivePracticeExercise());
        ui.practiceLevelFilter = levelFilterEl.value || 'all';
        const sortedAll = sortPracticeExercisesNaturally(state.practiceExercises || []);
        let matched = filterPracticeExercises(sortedAll, ui.practiceClassFilter, ui.practiceLevelFilter);
        if (matched.length === 0 && ui.practiceClassFilter !== 'all') {
          const levelOnly = filterPracticeExercises(sortedAll, 'all', ui.practiceLevelFilter);
          if (levelOnly.length > 0) {
            ui.practiceClassFilter = 'all';
            matched = levelOnly;
          } else {
            const isCfgEmpty = getConfiguredPracticeLevels().some(function (pl) {
              return ('level:' + pl.level_name) === ui.practiceLevelFilter;
            });
            if (isCfgEmpty) {
              ui.practiceClassFilter = 'all';
            }
          }
        }
        if (matched.length > 0 && !matched.some(function (e) { return e.exercise_id === ui.selectedPracticeExId; })) {
          ui.selectedPracticeExId = matched[0].exercise_id;
        } else if (matched.length === 0) {
          ui.selectedPracticeExId = null;
        }
        renderTeacherPracticeTab();
      });
    }

    if (resetFilterBtn) {
      resetFilterBtn.addEventListener('click', function () {
        flushDirtyPracticeBeforeSwitch(getActivePracticeExercise());
        ui.practiceClassFilter = 'all';
        ui.practiceLevelFilter = 'all';
        renderTeacherPracticeTab();
      });
    }

    const selectEl = document.getElementById('teacher-practice-select');
    if (selectEl) {
      selectEl.addEventListener('change', function () {
        flushDirtyPracticeBeforeSwitch(getActivePracticeExercise());
        ui.selectedPracticeExId = selectEl.value;
        renderTeacherPracticeTab();
      });
    }

    // 2. Sub-view Switcher (Soạn câu hỏi vs Điểm học sinh vs Tổng hợp tiến độ)
    document.querySelectorAll('[data-practice-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const view = btn.getAttribute('data-practice-view');
        if (view === 'progress') {
          renderPracticeProgressMatrix();
        }
        switchPracticeSubView(view);
      });
    });

    // 3. Create / Edit Practice Exercise Metadata Modal & Inline Controls
    const btnCreateEx = document.getElementById('btn-create-practice-ex');
    const btnEditMeta = document.getElementById('btn-edit-practice-meta');
    const btnSaveMetaInline = document.getElementById('btn-save-practice-meta-inline');
    const modalCreateEx = document.getElementById('modal-create-practice-ex');
    const btnCloseCreateEx = document.getElementById('btn-close-create-ex-modal');
    const btnCancelCreateEx = document.getElementById('btn-cancel-create-ex-modal');
    const formCreateEx = document.getElementById('form-create-new-practice-ex');

    function closePracticeMetaModal() {
      if (modalCreateEx) {
        modalCreateEx.classList.remove('is-open', 'is-visible');
      }
    }

    function openPracticeMetaModal(mode, targetEx) {
      if (!modalCreateEx || !formCreateEx) return;
      const modalTitleEl = document.getElementById('create-ex-modal-title');
      const modalHintEl = document.getElementById('create-ex-modal-hint');
      const submitBtnEl = document.getElementById('btn-submit-create-ex-modal');
      const titleInp = document.getElementById('new-ex-title');
      const levelSel = document.getElementById('new-ex-level');
      const tagInp = document.getElementById('new-ex-tag');

      if (mode === 'edit') {
        if (!targetEx) {
          showToast('Vui lòng tạo hoặc chọn một bài tập trước khi chỉnh sửa.');
          return;
        }
        formCreateEx.setAttribute('data-mode', 'edit');
        formCreateEx.setAttribute('data-edit-ex-id', targetEx.exercise_id);
        if (modalTitleEl) modalTitleEl.textContent = 'Sửa tên, trình độ & thuộc bài';
        if (modalHintEl) {
          modalHintEl.textContent =
            'Thay đổi tiêu đề, trình độ và nhãn thuộc bài sẽ được lưu lên hệ thống và đồng bộ với các lớp đã giao bài này.';
        }
        if (submitBtnEl) submitBtnEl.textContent = 'Lưu thay đổi';
        if (titleInp) titleInp.value = targetEx.title || '';
        if (levelSel) {
          const curLvl = String(targetEx.level_name || '').trim() || (isExplicitPracticeLevelMode() ? '' : inferPracticeLevelMeta(targetEx).shortLabel);
          populatePracticeLevelSelectOptions(levelSel, curLvl);
        }
        if (tagInp) tagInp.value = targetEx.lesson_tag || '';
      } else {
        const filteredInGroup = filterPracticeExercises(state.practiceExercises || [], ui.practiceClassFilter, ui.practiceLevelFilter);
        const nextNum = filteredInGroup.length + 1;
        let suggestedPrefix = getSelectablePracticeLevelNames()[0] || 'HSK 1';
        if (ui.practiceLevelFilter && ui.practiceLevelFilter.indexOf('level:') === 0 && ui.practiceLevelFilter !== 'level:__unassigned__') {
          suggestedPrefix = ui.practiceLevelFilter.slice(6);
        } else if (ui.practiceClassFilter && ui.practiceClassFilter.indexOf('class:') === 0) {
          suggestedPrefix = ui.practiceClassFilter.slice(6).replace(/^lớp\s+/i, '').trim() || suggestedPrefix;
        }
        formCreateEx.setAttribute('data-mode', 'create');
        formCreateEx.removeAttribute('data-edit-ex-id');
        if (modalTitleEl) modalTitleEl.textContent = 'Tạo bài tập luyện tập mới';
        if (modalHintEl) {
          modalHintEl.textContent =
            'Hệ thống sẽ tự động tạo sẵn bài tập mới để giáo viên thêm các phần câu hỏi hoặc nhập từ Excel.';
        }
        if (submitBtnEl) submitBtnEl.textContent = 'Tạo bài tập ngay';
        if (titleInp) titleInp.value = 'Bài luyện tập cuối buổi — ' + suggestedPrefix + ': Bài ' + nextNum;
        if (levelSel) {
          const filterLvlVal = (ui.practiceLevelFilter && ui.practiceLevelFilter.indexOf('level:') === 0 && ui.practiceLevelFilter !== 'level:__unassigned__')
            ? ui.practiceLevelFilter.slice(6)
            : (getSelectablePracticeLevelNames().find(function (n) {
                return suggestedPrefix.replace(/\s+/g, '').toLowerCase().indexOf(n.replace(/\s+/g, '').toLowerCase()) !== -1;
              }) || suggestedPrefix);
          populatePracticeLevelSelectOptions(levelSel, filterLvlVal);
        }
        if (tagInp) tagInp.value = 'Bài ' + nextNum;
      }

      modalCreateEx.classList.add('is-open', 'is-visible');
      setTimeout(function () {
        if (titleInp) {
          titleInp.focus();
          titleInp.select();
        }
      }, 60);
    }

    async function persistPracticeMetaUpdate(ex, nextTitle, nextTag, triggerBtns, loadingLabel, nextLevel) {
      if (!ex) return null;
      const active = getActivePracticeExercise();
      if (active && active.exercise_id === ex.exercise_id) {
        collectExerciseFromDom();
      }
      ex.title = nextTitle;
      ex.lesson_tag = nextTag;
      if (nextLevel !== undefined) {
        materializeImplicitPracticeLevelsIfNeeded();
        ex.level_name = String(nextLevel || '').trim();
      }

      if (active && active.exercise_id === ex.exercise_id) {
        const metaTitleInp = document.getElementById('ex-meta-title');
        const metaTagInp = document.getElementById('ex-meta-tag');
        const metaLvlInp = document.getElementById('ex-meta-level');
        if (metaTitleInp) metaTitleInp.value = ex.title;
        if (metaTagInp) metaTagInp.value = ex.lesson_tag;
        if (metaLvlInp && nextLevel !== undefined) metaLvlInp.value = ex.level_name || '';
      }

      const saveResult = await runWithLoading(
        triggerBtns,
        loadingLabel || 'Đang lưu thông tin đề...',
        async function () {
          const saveRes = await window.StudySnapStore.savePracticeExercise(state, ex);
          if (!saveRes || saveRes.ok !== false) {
            clearPracticeExerciseDirty(ex.exercise_id);
          }
          return saveRes;
        },
        {
          title: 'Đang lưu thông tin đề...',
          desc: 'Hệ thống đang cập nhật tiêu đề, trình độ, nhãn bài số và đồng bộ dữ liệu.'
        }
      );
      return saveResult;
    }

    if (btnCreateEx && modalCreateEx) {
      btnCreateEx.addEventListener('click', function () {
        openPracticeMetaModal('create', null);
      });
    }

    if (btnEditMeta && modalCreateEx) {
      btnEditMeta.addEventListener('click', function () {
        openPracticeMetaModal('edit', getActivePracticeExercise());
      });
    }

    if (modalCreateEx) {
      modalCreateEx.addEventListener('click', function (e) {
        if (e.target === modalCreateEx) {
          closePracticeMetaModal();
        }
      });
    }

    if (btnCloseCreateEx && modalCreateEx) {
      btnCloseCreateEx.addEventListener('click', closePracticeMetaModal);
    }

    if (btnCancelCreateEx && modalCreateEx) {
      btnCancelCreateEx.addEventListener('click', closePracticeMetaModal);
    }

    if (formCreateEx && modalCreateEx) {
      formCreateEx.addEventListener('submit', async function (e) {
        e.preventDefault();
        const mode = formCreateEx.getAttribute('data-mode') || 'create';
        const titleInp = document.getElementById('new-ex-title');
        const levelSel = document.getElementById('new-ex-level');
        const tagInp = document.getElementById('new-ex-tag');
        const submitBtn = formCreateEx.querySelector('button[type="submit"]');

        const title = (titleInp ? titleInp.value : '').trim();
        const levelName = levelSel ? String(levelSel.value || '').trim() : '';
        const tag = (tagInp ? tagInp.value : '').trim();
        if (!title || !tag) {
          showToast('Vui lòng nhập đầy đủ tiêu đề bài tập và thuộc bài!');
          if (!title && titleInp) titleInp.focus();
          else if (!tag && tagInp) tagInp.focus();
          return;
        }

        if (mode === 'edit') {
          const editExId = formCreateEx.getAttribute('data-edit-ex-id');
          const targetEx =
            (state.practiceExercises || []).find(function (item) {
              return item.exercise_id === editExId;
            }) || getActivePracticeExercise();
          if (!targetEx) {
            closePracticeMetaModal();
            return;
          }

          const res = await persistPracticeMetaUpdate(
            targetEx,
            title,
            tag,
            submitBtn,
            'Đang lưu thay đổi...',
            levelName
          );
          if (res && res.ok === false) {
            alert(res.error || 'Không thể lưu thông tin đề lên máy chủ. Vui lòng thử lại.');
            return;
          }
          ensurePracticeFilterIncludesExercise(targetEx.exercise_id);
          closePracticeMetaModal();
          renderAll();
          showToast('Đã cập nhật: [' + tag + '] ' + title);
          return;
        }

        const newEx = {
          exercise_id: 'EX_' + Date.now(),
          title: title,
          lesson_tag: tag,
          level_name: levelName,
          total_score: 0,
          thresholds: { very_good: 31, good: 25 },
          sections: []
        };

        if (!Array.isArray(state.practiceExercises)) {
          state.practiceExercises = [];
        }
        await runWithLoading(submitBtn, 'Đang tạo bài tập...', async function () {
          await window.StudySnapStore.savePracticeExercise(state, newEx);
        });
        clearPracticeExerciseDirty(newEx.exercise_id);
        ui.selectedPracticeExId = newEx.exercise_id;
        ensurePracticeFilterIncludesExercise(newEx.exercise_id);
        ui.practiceCurrentView = 'builder';
        closePracticeMetaModal();
        renderAll();
        showToast('Đã tạo bài tập mới: ' + title);
      });
    }

    // Title, Level & Tag live-sync locally to active exercise and auto-save on pause
    const metaTitleInput = document.getElementById('ex-meta-title');
    const metaLevelInput = document.getElementById('ex-meta-level');
    const metaTagInput = document.getElementById('ex-meta-tag');
    function syncMetaInputsToActiveEx() {
      const ex = getActivePracticeExercise();
      if (!ex) return;
      if (metaTitleInput) {
        ex.title = metaTitleInput.value.trim() || ex.title;
      }
      if (metaTagInput) {
        ex.lesson_tag = metaTagInput.value.trim() || ex.lesson_tag;
      }
      markPracticeExerciseDirty(ex, false);
      const sel = document.getElementById('teacher-practice-select');
      if (sel) {
        const opt = sel.querySelector('option[value="' + ex.exercise_id + '"]');
        if (opt) {
          opt.textContent = formatPracticeOptionLabel(ex);
          syncSearchableSelect(sel);
        }
      }
    }
    if (metaTitleInput) {
      metaTitleInput.addEventListener('input', syncMetaInputsToActiveEx);
    }
    if (metaTagInput) {
      metaTagInput.addEventListener('input', syncMetaInputsToActiveEx);
    }
    if (metaLevelInput) {
      metaLevelInput.addEventListener('change', async function () {
        const ex = getActivePracticeExercise();
        if (!ex) return;
        const nextLevel = String(metaLevelInput.value || '').trim();
        materializeImplicitPracticeLevelsIfNeeded();
        collectExerciseFromDom();
        ex.level_name = nextLevel;
        savePracticeDraftLocally(ex);
        ensurePracticeFilterIncludesExercise(ex.exercise_id);
        renderTeacherPracticeTab();
        const saveRes = await runWithLoading(metaLevelInput, 'Đang chuyển trình độ...', async function () {
          return await window.StudySnapStore.savePracticeExercise(state, ex);
        });
        if (!saveRes || saveRes.ok !== false) {
          clearPracticeExerciseDirty(ex.exercise_id);
          showToast(nextLevel ? 'Đã chuyển đề sang trình độ "' + nextLevel + '"!' : 'Đã gỡ trình độ khỏi đề này.');
        }
      });
    }

    if (btnSaveMetaInline) {
      btnSaveMetaInline.addEventListener('click', async function () {
        const ex = getActivePracticeExercise();
        if (!ex) {
          showToast('Vui lòng tạo hoặc chọn một bài tập trước khi lưu.');
          return;
        }
        const nextTitle = metaTitleInput ? metaTitleInput.value.trim() : '';
        const nextLevel = metaLevelInput ? String(metaLevelInput.value || '').trim() : undefined;
        const nextTag = metaTagInput ? metaTagInput.value.trim() : '';
        if (!nextTitle || !nextTag) {
          showToast('Vui lòng nhập đầy đủ tiêu đề bài tập và thuộc bài!');
          if (!nextTitle && metaTitleInput) metaTitleInput.focus();
          else if (!nextTag && metaTagInput) metaTagInput.focus();
          return;
        }
        const res = await persistPracticeMetaUpdate(
          ex,
          nextTitle,
          nextTag,
          btnSaveMetaInline,
          'Đang lưu...',
          nextLevel
        );
        if (res && res.ok === false) {
          alert(res.error || 'Không thể lưu thông tin đề lên máy chủ. Vui lòng thử lại.');
          return;
        }
        ensurePracticeFilterIncludesExercise(ex.exercise_id);
        renderAll();
        showToast('Đã lưu: [' + nextTag + '] ' + nextTitle);
      });
    }

    // Top Bar & Sticky Bar Save Button Triggers
    function triggerPracticeExerciseFormSubmit() {
      const form = document.getElementById('teacher-exercise-meta-form');
      if (form) {
        if (typeof form.requestSubmit === 'function') {
          form.requestSubmit();
        } else {
          form.dispatchEvent(new Event('submit', { cancelable: true }));
        }
      }
    }

    const btnSaveTop = document.getElementById('btn-save-top-bar');
    if (btnSaveTop) {
      btnSaveTop.addEventListener('click', triggerPracticeExerciseFormSubmit);
    }

    const btnSaveSticky = document.getElementById('btn-save-sticky-bar');
    if (btnSaveSticky) {
      btnSaveSticky.addEventListener('click', triggerPracticeExerciseFormSubmit);
    }

    // 4. Quick Add Section Buttons (matching, multiple_choice, fill_blank_wordbank, error_correction, translation)
    document.querySelectorAll('[data-quick-add-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const ex = getActivePracticeExercise() || createFreshPracticeExercise(null, null, false);
        collectExerciseFromDom();
        const type = btn.getAttribute('data-quick-add-type');
        const nextNum = (ex.sections || []).length + 1;
        const newSec = createDefaultSection(type, nextNum);
        if (!ex.sections) ex.sections = [];
        ex.sections.push(newSec);

        let total = 0;
        ex.sections.forEach(function (s) {
          total += Number(s.max_score || 0);
        });
        ex.total_score = total;

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
        showToast('Đã thêm mẫu ' + newSec.title + ' (hãy bấm "Lưu đề nhanh" khi soạn xong).');

        setTimeout(function () {
          const newCard = document.querySelector('[data-sec-card="' + newSec.section_id + '"]');
          if (newCard) {
            newCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 80);
      });
    });

    // 5. Exercise Meta & Sections Save Submit
    const metaForm = document.getElementById('teacher-exercise-meta-form');
    if (metaForm) {
      metaForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const titleInput = document.getElementById('ex-meta-title');
        const levelInput = document.getElementById('ex-meta-level');
        const tagInput = document.getElementById('ex-meta-tag');
        const threshGood = document.getElementById('ex-meta-thresh-good');
        const threshVeryGood = document.getElementById('ex-meta-thresh-verygood');

        const titleVal = titleInput ? titleInput.value.trim() : '';
        const levelVal = levelInput ? String(levelInput.value || '').trim() : undefined;
        const tagVal = tagInput ? tagInput.value.trim() : '';
        if (!titleVal || !tagVal) {
          showToast('Vui lòng nhập đầy đủ tiêu đề bài tập và thuộc bài!');
          if (!titleVal && titleInput) titleInput.focus();
          else if (!tagVal && tagInput) tagInput.focus();
          return;
        }

        const ex = getActivePracticeExercise() || createFreshPracticeExercise(titleVal, tagVal, false, levelVal);

        collectExerciseFromDom();

        ex.title = titleVal;
        ex.lesson_tag = tagVal;
        if (levelVal !== undefined && isExplicitPracticeLevelMode()) {
          ex.level_name = levelVal;
        }
        if (!ex.thresholds) ex.thresholds = { good: 25, very_good: 31 };
        ex.thresholds.good = parseInt(threshGood ? threshGood.value : 25, 10) || 25;
        ex.thresholds.very_good = parseInt(threshVeryGood ? threshVeryGood.value : 31, 10) || 31;

        let total = 0;
        (ex.sections || []).forEach(function (s) {
          total += Number(s.max_score || 0);
        });
        ex.total_score = total;

        cancelPracticeAutoSaveTimer(ex.exercise_id);
        const saveBtns = [
          document.getElementById('btn-save-top-bar'),
          document.getElementById('btn-save-sticky-bar'),
          document.getElementById('btn-save-practice-meta-inline')
        ].filter(Boolean);
        const res = await runWithLoading(saveBtns, 'Đang lưu đề...', async function () {
          return await window.StudySnapStore.savePracticeExercise(state, ex);
        });
        if (res && res.ok === false) {
          if (res.sessionExpired) {
            markPracticeExerciseDirty(ex, true);
            return;
          }
          alert(res.error || 'Không thể lưu bài tập lên máy chủ. Vui lòng thử lại.');
          return;
        }
        clearPracticeExerciseDirty(ex.exercise_id);
        renderAll();
        showToast('Đã lưu bài tập "' + ex.title + '" thành công!');
      });
    }

    // 6. Delete Current Exercise Button
    const btnDeleteEx = document.getElementById('btn-delete-current-ex');
    if (btnDeleteEx) {
      btnDeleteEx.addEventListener('click', async function () {
        const ex = getActivePracticeExercise();
        if (!ex) return;
        if (
          window.confirm(
            'Chuyển bài tập "' +
              ex.title +
              '" vào Kho lưu trữ?\n\nToàn bộ câu hỏi, file nghe và bài nộp học sinh sẽ được giữ lại để cô khôi phục bất kỳ lúc nào.'
          )
        ) {
          cancelPracticeAutoSaveTimer(ex.exercise_id);
          await runWithLoading(btnDeleteEx, 'Đang lưu trữ...', async function () {
            await window.StudySnapStore.deletePracticeExercise(state, ex.exercise_id);
          });
          delete practiceAutoSaveState.statusByExId[ex.exercise_id];
          clearPracticeExerciseDirty(ex.exercise_id);
          ui.selectedPracticeExId =
            state.practiceExercises && state.practiceExercises[0]
              ? state.practiceExercises[0].exercise_id
              : null;
          renderAll();
          showToast('Đã chuyển bài tập vào Kho lưu trữ!');
        }
      });
    }

    // 7. Add New Section Button (Fallback if present in DOM)
    const btnAddNewSec = document.getElementById('btn-add-new-section');
    if (btnAddNewSec) {
      btnAddNewSec.addEventListener('click', function () {
        const ex = getActivePracticeExercise();
        if (!ex) return;
        collectExerciseFromDom();
        const nextNum = (ex.sections || []).length + 1;
        const newSec = createDefaultSection('multiple_choice', nextNum);
        if (!ex.sections) ex.sections = [];
        ex.sections.push(newSec);

        let total = 0;
        ex.sections.forEach(function (s) {
          total += Number(s.max_score || 0);
        });
        ex.total_score = total;

        savePracticeDraftLocally(ex);
        renderTeacherPracticeTab();
        showToast('Đã thêm phần mới (hãy bấm "Lưu đề nhanh" khi soạn xong).');
      });
    }

    // 6. CSV Export Button
    const btnExportCsv = document.getElementById('btn-export-practice-csv');
    if (btnExportCsv) {
      btnExportCsv.addEventListener('click', exportPracticeSubmissionsToCsv);
    }

    // 6b. Tab 1 Progress Summary Matrix Controls & Export
    const btnExportProgressCsv = document.getElementById('btn-export-practice-progress-csv');
    if (btnExportProgressCsv) {
      btnExportProgressCsv.addEventListener('click', exportPracticeProgressToCsv);
    }

    const btnBackBuilder = document.getElementById('btn-back-to-practice-builder');
    if (btnBackBuilder) {
      btnBackBuilder.addEventListener('click', function () {
        switchPracticeSubView('builder');
      });
    }

    const btnJumpProgress = document.getElementById('btn-jump-practice-progress');
    if (btnJumpProgress) {
      btnJumpProgress.addEventListener('click', function () {
        renderPracticeProgressMatrix();
        switchPracticeSubView('progress');
      });
    }

    const pracClassFilter = document.getElementById('practice-progress-class-filter');
    if (pracClassFilter) {
      pracClassFilter.addEventListener('change', function () {
        ui.practiceProgressClass = pracClassFilter.value || 'all';
        renderPracticeProgressMatrix();
      });
    }

    const pracScopeFilter = document.getElementById('practice-progress-scope-filter');
    if (pracScopeFilter) {
      pracScopeFilter.addEventListener('change', function () {
        ui.practiceProgressScope = pracScopeFilter.value === 'all' ? 'all' : 'assigned';
        renderPracticeProgressMatrix();
      });
    }

    const pracSearchInput = document.getElementById('practice-progress-search');
    if (pracSearchInput) {
      pracSearchInput.addEventListener('input', function () {
        ui.practiceProgressSearch = pracSearchInput.value || '';
        renderPracticeProgressMatrix();
      });
    }

    document.querySelectorAll('[data-practice-matrix-filter]').forEach(function (pill) {
      pill.addEventListener('click', function () {
        ui.practiceProgressFilter = pill.getAttribute('data-practice-matrix-filter') || 'all';
        renderPracticeProgressMatrix();
      });
    });

    const pracSortEl = document.getElementById('practice-progress-sort');
    if (pracSortEl) {
      pracSortEl.addEventListener('change', function () {
        ui.practiceProgressSort = pracSortEl.value || 'default';
        renderPracticeProgressMatrix();
      });
    }

    const pracMatrixThead = document.getElementById('practice-matrix-thead');
    if (pracMatrixThead) {
      pracMatrixThead.addEventListener('click', function (ev) {
        const sortBtn = ev.target && ev.target.closest ? ev.target.closest('[data-prac-sort-col]') : null;
        if (sortBtn) {
          const colKey = sortBtn.getAttribute('data-prac-sort-col');
          if (colKey) {
            ui.practiceProgressSort = getNextMatrixSortKey(ui.practiceProgressSort, colKey);
            renderPracticeProgressMatrix();
          }
          return;
        }
        const jumpBtn = ev.target && ev.target.closest ? ev.target.closest('[data-jump-practice-ex]') : null;
        if (!jumpBtn) return;
        const exId = jumpBtn.getAttribute('data-jump-practice-ex');
        if (!exId) return;
        flushDirtyPracticeBeforeSwitch(getActivePracticeExercise());
        ui.selectedPracticeExId = exId;
        ensurePracticeFilterIncludesExercise(exId);
        switchPracticeSubView('submissions');
        renderTeacherPracticeTab();
      });
    }

    const pracMatrixTbody = document.getElementById('practice-matrix-tbody');
    if (pracMatrixTbody) {
      pracMatrixTbody.addEventListener('click', function (ev) {
        const target = ev.target && ev.target.closest ? ev.target : null;
        if (!target) return;

        const gradeBtn = target.closest('[data-open-manual-sub]');
        if (gradeBtn) {
          const subId = gradeBtn.getAttribute('data-open-manual-sub');
          if (subId) openManualGradingModal(subId);
          return;
        }

        const showAllBtn = target.closest('[data-practice-show-all]');
        if (showAllBtn) {
          ui.practiceProgressScope = 'all';
          renderPracticeProgressMatrix();
          return;
        }

        const resetBtn = target.closest('[data-practice-reset-filter]');
        if (resetBtn) {
          ui.practiceProgressFilter = 'all';
          ui.practiceProgressSearch = '';
          if (pracSearchInput) pracSearchInput.value = '';
          renderPracticeProgressMatrix();
        }
      });
    }

    // 7. Modals: Open & Close bindings
    // JSON Modal
    const btnOpenJson = document.getElementById('btn-open-json-modal');
    const modalJson = document.getElementById('modal-json-import');
    const btnCloseJson = document.getElementById('btn-close-json-modal');
    const btnCancelJson = document.getElementById('btn-cancel-json-modal');
    const btnSubmitJson = document.getElementById('btn-submit-json-import');
    const btnLoadSampleJson = document.getElementById('btn-load-sample-json');

    if (btnOpenJson && modalJson) {
      btnOpenJson.addEventListener('click', function () {
        modalJson.classList.add('is-visible');
      });
    }
    if (btnCloseJson && modalJson) {
      btnCloseJson.addEventListener('click', function () {
        modalJson.classList.remove('is-visible');
      });
    }
    if (btnCancelJson && modalJson) {
      btnCancelJson.addEventListener('click', function () {
        modalJson.classList.remove('is-visible');
      });
    }
    if (btnLoadSampleJson) {
      btnLoadSampleJson.addEventListener('click', function () {
        const sample =
          (state.practiceExercises && state.practiceExercises[0]) || null;
        const textarea = document.getElementById('json-import-textarea');
        if (textarea && sample) {
          textarea.value = JSON.stringify(sample, null, 2);
        }
      });
    }
    if (btnSubmitJson) {
      btnSubmitJson.addEventListener('click', handleJsonImport);
    }

    // Excel Modal
    const btnOpenExcel = document.getElementById('btn-open-excel-modal');
    const modalExcel = document.getElementById('modal-excel-paste');
    const btnCloseExcel = document.getElementById('btn-close-excel-modal');
    const btnCancelExcel = document.getElementById('btn-cancel-excel-modal');
    const btnSubmitExcel = document.getElementById('btn-submit-excel-paste');

    if (btnOpenExcel && modalExcel) {
      btnOpenExcel.addEventListener('click', function () {
        modalExcel.classList.add('is-visible');
      });
    }
    if (btnCloseExcel && modalExcel) {
      btnCloseExcel.addEventListener('click', function () {
        modalExcel.classList.remove('is-visible');
      });
    }
    if (btnCancelExcel && modalExcel) {
      btnCancelExcel.addEventListener('click', function () {
        modalExcel.classList.remove('is-visible');
      });
    }
    if (btnSubmitExcel) {
      btnSubmitExcel.addEventListener('click', handleExcelPaste);
    }

    // Manual Grading Modal Close & Submit
    const modalManual = document.getElementById('modal-manual-grading');
    const btnCloseManual = document.getElementById('btn-close-manual-modal');
    const btnCancelManual = document.getElementById('btn-cancel-manual-modal');
    const manualForm = document.getElementById('manual-grading-form');

    if (btnCloseManual && modalManual) {
      btnCloseManual.addEventListener('click', function () {
        modalManual.classList.remove('is-open', 'is-visible');
      });
    }
    if (btnCancelManual && modalManual) {
      btnCancelManual.addEventListener('click', function () {
        modalManual.classList.remove('is-open', 'is-visible');
      });
    }

    if (manualForm) {
      manualForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (!ui.activeGradingSubId) return;

        const sub = (state.practiceSubmissions || []).find(function (s) {
          return s.submission_id === ui.activeGradingSubId;
        });
        if (!sub) return;

        const ex =
          (state.practiceExercises || []).find(function (e) {
            return e.exercise_id === sub.exercise_id;
          }) || getActivePracticeExercise();

        const manualGrades = sub.manual_grades || {};
        let manualSum = 0;

        document.querySelectorAll('[data-manual-item-score]').forEach(function (inp) {
          const itemId = inp.getAttribute('data-manual-item-score');
          const score = parseFloat(inp.value) || 0;
          const commentInp = document.querySelector(
            '[data-manual-item-comment="' + itemId + '"]'
          );
          const comment = commentInp ? commentInp.value.trim() : '';
          manualGrades[itemId] = { score: score, comment: comment };
          manualSum += score;
        });

        const nextSectionScores = {};
        const prevSecScores = sub.section_scores || {};
        ((ex && ex.sections) || []).forEach(function (sec) {
          if (sec && sec.section_id && prevSecScores[sec.section_id] !== undefined) {
            nextSectionScores[sec.section_id] = prevSecScores[sec.section_id];
          }
        });
        document.querySelectorAll('[data-section-score-edit]').forEach(function (inp) {
          const secId = inp.getAttribute('data-section-score-edit');
          if (!secId) return;
          const parsed = parseFloat(inp.value);
          const safeVal = Number.isFinite(parsed) ? Math.max(0, Math.round(parsed * 100) / 100) : 0;
          nextSectionScores[secId] = safeVal;
        });

        // Recalculate each section containing manual items (supports multiple translation / short_answer sections):
        ((ex && ex.sections) || []).forEach(function (sec) {
          if ((sec.type === 'translation' || sec.type === 'short_answer') && hasManualItemsInSection(sec)) {
            let secSum = 0;
            ((sec.data && sec.data.items) || []).forEach(function (item) {
              const pts = getTeacherPracticeItemPoints(item);
              const hasKey = Array.isArray(item && item.accepted) && item.accepted.length > 0;
              const isManualItem = Boolean(item && (item.mode === 'manual' || (sec.type === 'short_answer' && !hasKey)));
              if (isManualItem) {
                const mg = manualGrades[item.id];
                secSum += mg ? Math.min(pts, Math.max(0, Number(mg.score || 0))) : 0;
              } else {
                const userVal =
                  sub.answers && sub.answers[sec.section_id] && sub.answers[sec.section_id][item.id];
                const ok = item.mode === 'keywords'
                  ? window.StudySnapStore.isKeywordsMatch(userVal, item.required_keywords || [])
                  : window.StudySnapStore.isAnswerMatch(userVal, item.accepted || []);
                if (ok) secSum += pts;
              }
            });
            nextSectionScores[sec.section_id] = Math.round(secSum * 100) / 100;
          }
        });
        sub.section_scores = nextSectionScores;

        // Recalculate total score
        let newTotal = 0;
        Object.keys(nextSectionScores).forEach(function (k) {
          newTotal += Number(nextSectionScores[k] || 0);
        });
        newTotal = Math.round(newTotal * 100) / 100;

        const maxForRating = Number((ex && ex.total_score) || sub.max_score || 35) || 35;
        sub.max_score = maxForRating;
        const ratingObj = window.StudySnapStore.calculateRating(newTotal, ex && ex.thresholds, maxForRating);
        const newRatingKey = ratingObj && ratingObj.key ? ratingObj.key : 'needs_review';

        const submitManualBtn = manualForm.querySelector('button[type="submit"]');
        await runWithLoading(submitManualBtn, 'Đang lưu điểm...', async function () {
          await window.StudySnapStore.gradeManualTranslation(
            state,
            sub.submission_id,
            manualGrades,
            newTotal,
            newRatingKey,
            nextSectionScores
          );
        });

        if (modalManual) modalManual.classList.remove('is-open', 'is-visible');
        renderTeacherPracticeTab();
        showToast('Đã lưu điểm và cập nhật chi tiết bài làm của học sinh!');
      });
    }
  }

  function switchTeacherTab(tabId) {
    if (ui.activeTab === 'practice' && tabId !== 'practice') {
      flushDirtyPracticeBeforeSwitch(getActivePracticeExercise());
    }
    ui.activeTab = tabId;
    document.querySelectorAll('[data-teacher-tab]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-teacher-tab') === tabId);
    });
    document.querySelectorAll('.module-section').forEach(function (sec) {
      sec.classList.toggle('is-active', sec.id === 'teacher-tab-' + tabId);
    });
    if (tabId === 'practice') {
      renderTeacherPracticeTab();
    } else if (tabId === 'content') {
      renderContentAndExitLogsTab();
    } else if (tabId === 'grading') {
      renderSummaryStats();
      renderGradingPanel();
    renderSessionManager();
      renderProgressMatrix();
    } else if (tabId === 'accounts') {
      renderStudentAccountsTab();
    }
  }

  function bindEvents() {
    bindTeacherPracticeEvents();

    document.querySelectorAll('[data-teacher-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTeacherTab(btn.getAttribute('data-teacher-tab'));
      });
    });

    const jumpCreateStudentBtn = document.getElementById('btn-jump-create-student');
    if (jumpCreateStudentBtn) {
      jumpCreateStudentBtn.addEventListener('click', function () {
        switchTeacherTab('accounts');
        const nameInput = document.getElementById('new-student-name');
        if (nameInput) nameInput.focus();
      });
    }

    const exportCsvBtn = document.getElementById('btn-export-matrix-csv');
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', exportMatrixToCsv);
    }

    const logoutBtn = document.getElementById('btn-teacher-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        sessionIssuedPasswords.clear();
        visibleStudentPasswordIds.clear();
        window.StudySnapAuth.logout();
      });
    }

    const changePwdBtn = document.getElementById('btn-teacher-change-password');
    const modalChangePwd = document.getElementById('modal-change-password');
    const closeChangePwdBtn = document.getElementById('btn-close-change-pwd-modal');
    const cancelChangePwdBtn = document.getElementById('btn-cancel-change-pwd-modal');
    const formTeacherPwd = document.getElementById('teacher-change-password-form');

    function setTeacherPwdModalOpen(open) {
      if (!modalChangePwd) return;
      modalChangePwd.classList.toggle('is-open', Boolean(open));
      modalChangePwd.classList.toggle('is-visible', Boolean(open));
      if (open) {
        if (formTeacherPwd) formTeacherPwd.reset();
        const curInput = document.getElementById('teacher-current-password');
        if (curInput) setTimeout(function () { curInput.focus(); }, 40);
      }
    }

    if (changePwdBtn && modalChangePwd) {
      changePwdBtn.addEventListener('click', function () {
        setTeacherPwdModalOpen(true);
      });
    }
    if (closeChangePwdBtn) {
      closeChangePwdBtn.addEventListener('click', function () {
        setTeacherPwdModalOpen(false);
      });
    }
    if (cancelChangePwdBtn) {
      cancelChangePwdBtn.addEventListener('click', function () {
        setTeacherPwdModalOpen(false);
      });
    }
    if (modalChangePwd) {
      modalChangePwd.addEventListener('click', function (ev) {
        if (ev.target === modalChangePwd) setTeacherPwdModalOpen(false);
      });
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && modalChangePwd.classList.contains('is-open')) {
          setTeacherPwdModalOpen(false);
        }
      });
    }
    if (formTeacherPwd) {
      formTeacherPwd.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        const curPwd = String((document.getElementById('teacher-current-password') || {}).value || '').trim();
        const newPwd = String((document.getElementById('teacher-new-password') || {}).value || '').trim();
        const confirmPwd = String((document.getElementById('teacher-confirm-password') || {}).value || '').trim();
        if (!curPwd || newPwd.length < 6) {
          showToast('Mật khẩu mới phải có tối thiểu 6 ký tự.');
          return;
        }
        if (newPwd !== confirmPwd) {
          showToast('Mật khẩu xác nhận không khớp với mật khẩu mới.');
          return;
        }
        const submitBtn = document.getElementById('btn-submit-teacher-change-pwd');
        let res = null;
        await runWithLoading(submitBtn, 'Đang cập nhật...', async function () {
          res = await window.StudySnapStore.syncPostToGas(state, {
            action: 'changePassword',
            role: 'teacher',
            user_id: currentUser.id,
            current_password: curPwd,
            new_password: newPwd
          });
        });
        if (!res || !res.ok) {
          showToast((res && res.error) || 'Không thể đổi mật khẩu lúc này.');
          return;
        }
        setTeacherPwdModalOpen(false);
        showToast('Đã đổi mật khẩu Giáo viên thành công! Các phiên đăng nhập cũ ở thiết bị khác đã được đăng xuất.');
      });
    }

    // Kho lưu trữ (Recycle Bin)
    const recycleUi = {
      filter: 'all',
      search: '',
      loading: false,
      error: '',
      items: [],
      expandedMediaIds: new Set()
    };
    const btnOpenRecycleBin = document.getElementById('btn-open-recycle-bin');
    const modalRecycleBin = document.getElementById('modal-recycle-bin');
    const btnCloseRecycleBin = document.getElementById('btn-close-recycle-bin-modal');
    const btnRefreshRecycleBin = document.getElementById('btn-refresh-recycle-bin');
    const recycleSearchInp = document.getElementById('recycle-bin-search');
    const recycleFiltersEl = document.getElementById('recycle-bin-filters');
    const recycleBodyEl = document.getElementById('recycle-bin-body');

    function getRecycleTypeMeta(entityType) {
      if (entityType === 'practice_exercise') return { label: 'Đề luyện tập', badgeClass: 'is-practice', category: 'practice' };
      if (entityType === 'practice_revision') return { label: 'Bản lưu trước sửa', badgeClass: 'is-revision', category: 'practice' };
      if (entityType === 'assignment') return { label: 'BVN & Bài nộp', badgeClass: '', category: 'homework' };
      if (entityType === 'media') return { label: 'File Voice/Media', badgeClass: 'is-media', category: 'media' };
      if (entityType === 'student') return { label: 'Tài khoản học sinh', badgeClass: 'is-student', category: 'people' };
      if (entityType === 'class') return { label: 'Lớp học', badgeClass: 'is-class', category: 'people' };
      if (entityType === 'vocabulary') return { label: 'Từ vựng', badgeClass: '', category: 'vocabulary' };
      return { label: 'Dữ liệu khác', badgeClass: '', category: 'all' };
    }

    function matchesRecycleFilter(item) {
      if (!item) return false;
      const meta = getRecycleTypeMeta(item.entity_type);
      const hasMedia = Array.isArray(item.media_previews) && item.media_previews.length > 0;
      if (recycleUi.filter === 'media') {
        if (meta.category !== 'media' && !hasMedia) return false;
      } else if (recycleUi.filter !== 'all' && meta.category !== recycleUi.filter) {
        return false;
      }
      const q = String(recycleUi.search || '').trim().toLowerCase();
      if (!q) return true;
      const haystack = [item.title, item.subtitle, item.entity_id, item.deleted_by, item.deleted_at, meta.label]
        .join(' ')
        .toLowerCase();
      return haystack.indexOf(q) >= 0;
    }

    function renderRecycleBinBody() {
      if (!recycleBodyEl) return;
      if (recycleUi.loading) {
        recycleBodyEl.innerHTML =
          '<div class="recycle-empty-state">' +
            '<span class="ss-spinner" aria-hidden="true"></span>' +
            '<p class="recycle-empty-title" style="margin-top: 10px;">Đang tải dữ liệu Kho lưu trữ...</p>' +
          '</div>';
        return;
      }
      if (recycleUi.error) {
        recycleBodyEl.innerHTML =
          '<div class="recycle-error-box" role="alert">' +
            '<span>' + escapeHtml(recycleUi.error) + '</span>' +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-retry-recycle-bin">Thử lại</button>' +
          '</div>';
        const retryBtn = document.getElementById('btn-retry-recycle-bin');
        if (retryBtn) {
          retryBtn.addEventListener('click', function () {
            loadRecycleBinData();
          });
        }
        return;
      }

      const filtered = (recycleUi.items || []).filter(matchesRecycleFilter);
      if (filtered.length === 0) {
        const isUnfilteredEmpty = !recycleUi.items || recycleUi.items.length === 0;
        recycleBodyEl.innerHTML =
          '<div class="recycle-empty-state">' +
            '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<polyline points="21 8 21 21 3 21 3 8"></polyline>' +
              '<rect x="1" y="3" width="22" height="5" rx="1"></rect>' +
              '<line x1="10" y1="12" x2="14" y2="12"></line>' +
            '</svg>' +
            '<p class="recycle-empty-title">' +
              (isUnfilteredEmpty ? 'Kho lưu trữ hiện đang trống' : 'Không tìm thấy mục phù hợp với bộ lọc') +
            '</p>' +
            '<p class="recycle-item-subtitle">' +
              (isUnfilteredEmpty
                ? 'Khi xóa đề bài, học sinh, BVN hoặc thay file ghi âm mới, bản cũ sẽ tự động được giữ lại tại đây để cô khôi phục.'
                : 'Hãy xóa từ khóa tìm kiếm hoặc chọn bộ lọc "Tất cả" để xem đầy đủ danh sách.') +
            '</p>' +
          '</div>';
        return;
      }

      recycleBodyEl.innerHTML =
        '<div class="recycle-bin-list">' +
        filtered.map(function (item) {
          const meta = getRecycleTypeMeta(item.entity_type);
          const daysLeft = Math.max(0, Number(item.days_left || 0));
          const daysClass = daysLeft <= 3 ? ' is-expiring' : '';
          const previews = Array.isArray(item.media_previews) ? item.media_previews : [];
          const isExpanded = recycleUi.expandedMediaIds.has(item.archive_id);

          let mediaHtml = '';
          if (previews.length > 0) {
            mediaHtml +=
              '<div class="recycle-media-toggle">' +
                '<button type="button" class="btn btn-outline btn-sm" data-recycle-preview-toggle="' + escapeHtml(item.archive_id) + '">' +
                  (isExpanded ? 'Thu gọn tệp đính kèm' : 'Nghe / xem tệp đính kèm (' + previews.length + ')') +
                '</button>' +
              '</div>';
            if (isExpanded) {
              mediaHtml += '<div class="recycle-media-drawer">';
              previews.forEach(function (mp) {
                if (!mp || !mp.url) return;
                if (mp.kind === 'video') {
                  mediaHtml += window.StudySnapAudio.renderVideoPlayer({
                    url: mp.url,
                    label: mp.label || 'Video lưu trữ',
                    compact: true
                  });
                } else if (mp.kind === 'image') {
                  mediaHtml += window.StudySnapAudio.renderImageViewer({
                    url: mp.url,
                    label: mp.label || 'Ảnh lưu trữ',
                    compact: false
                  });
                } else {
                  mediaHtml += window.StudySnapAudio.renderVoicePlayer({
                    url: mp.url,
                    label: mp.label || 'Audio lưu trữ',
                    requireRealAudio: true,
                    showSpeedToggle: true
                  });
                }
              });
              mediaHtml += '</div>';
            }
          }

          return (
            '<div class="recycle-item-row" data-recycle-id="' + escapeHtml(item.archive_id) + '">' +
              '<div class="recycle-item-main">' +
                '<div class="recycle-item-badges">' +
                  '<span class="recycle-type-tag ' + meta.badgeClass + '">' + escapeHtml(meta.label) + '</span>' +
                  '<span class="recycle-days-badge tabular-nums' + daysClass + '">Còn ' + daysLeft + ' ngày</span>' +
                '</div>' +
                '<h3 class="recycle-item-title">' + escapeHtml(item.title || item.entity_id || 'Mục đã lưu trữ') + '</h3>' +
                (item.subtitle ? '<p class="recycle-item-subtitle">' + escapeHtml(item.subtitle) + '</p>' : '') +
                '<div class="recycle-item-meta tabular-nums">' +
                  'Lưu lúc: ' + escapeHtml(item.deleted_at || '—') +
                  (item.deleted_by ? ' • Người thao tác: ' + escapeHtml(item.deleted_by) : '') +
                  (item.entity_id ? ' • Mã: ' + escapeHtml(item.entity_id) : '') +
                '</div>' +
                mediaHtml +
              '</div>' +
              '<div class="recycle-item-actions">' +
                '<button type="button" class="btn btn-primary btn-sm" data-recycle-restore="' + escapeHtml(item.archive_id) + '">Khôi phục lại</button>' +
                '<button type="button" class="btn btn-outline btn-sm recycle-purge-btn" data-recycle-purge="' + escapeHtml(item.archive_id) + '">Xóa vĩnh viễn</button>' +
              '</div>' +
            '</div>'
          );
        }).join('') +
        '</div>';

      if (window.StudySnapAudio) {
        if (typeof window.StudySnapAudio.hydrateVideoPlayers === 'function') {
          window.StudySnapAudio.hydrateVideoPlayers(recycleBodyEl);
        }
        if (typeof window.StudySnapAudio.hydrateImageViewers === 'function') {
          window.StudySnapAudio.hydrateImageViewers(recycleBodyEl);
        }
      }
    }

    async function loadRecycleBinData() {
      if (!window.StudySnapStore || typeof window.StudySnapStore.fetchRecycleBin !== 'function') return;
      recycleUi.loading = true;
      recycleUi.error = '';
      renderRecycleBinBody();
      const res = await window.StudySnapStore.fetchRecycleBin(state);
      recycleUi.loading = false;
      if (!res || !res.ok) {
        recycleUi.error = (res && res.error) || 'Không thể tải danh sách Kho lưu trữ.';
        recycleUi.items = [];
        renderRecycleBinBody();
        return;
      }
      recycleUi.items = Array.isArray(res.items) ? res.items : [];
      renderRecycleBinBadge();
      renderRecycleBinBody();
    }

    function setRecycleBinModalOpen(open) {
      if (!modalRecycleBin) return;
      modalRecycleBin.classList.toggle('is-open', Boolean(open));
      modalRecycleBin.classList.toggle('is-visible', Boolean(open));
      if (open) {
        recycleUi.expandedMediaIds.clear();
        loadRecycleBinData();
      } else if (window.StudySnapAudio && typeof window.StudySnapAudio.pauseAll === 'function') {
        window.StudySnapAudio.pauseAll();
      }
    }

    if (btnOpenRecycleBin && modalRecycleBin) {
      btnOpenRecycleBin.addEventListener('click', function () {
        setRecycleBinModalOpen(true);
      });
    }
    if (btnCloseRecycleBin) {
      btnCloseRecycleBin.addEventListener('click', function () {
        setRecycleBinModalOpen(false);
      });
    }
    if (modalRecycleBin) {
      modalRecycleBin.addEventListener('click', function (ev) {
        if (ev.target === modalRecycleBin) {
          setRecycleBinModalOpen(false);
        }
      });
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && modalRecycleBin.classList.contains('is-open')) {
          setRecycleBinModalOpen(false);
        }
      });
    }
    if (btnRefreshRecycleBin) {
      btnRefreshRecycleBin.addEventListener('click', function () {
        loadRecycleBinData();
      });
    }
    if (recycleSearchInp) {
      recycleSearchInp.addEventListener('input', function () {
        recycleUi.search = recycleSearchInp.value || '';
        renderRecycleBinBody();
      });
    }
    if (recycleFiltersEl) {
      recycleFiltersEl.addEventListener('click', function (ev) {
        const pill = ev.target.closest('[data-recycle-filter]');
        if (!pill) return;
        recycleUi.filter = pill.getAttribute('data-recycle-filter') || 'all';
        recycleFiltersEl.querySelectorAll('[data-recycle-filter]').forEach(function (btn) {
          const active = btn === pill;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        renderRecycleBinBody();
      });
    }
    if (recycleBodyEl) {
      recycleBodyEl.addEventListener('click', async function (ev) {
        const toggleBtn = ev.target.closest('[data-recycle-preview-toggle]');
        if (toggleBtn) {
          const arcId = toggleBtn.getAttribute('data-recycle-preview-toggle');
          if (arcId) {
            if (recycleUi.expandedMediaIds.has(arcId)) {
              recycleUi.expandedMediaIds.delete(arcId);
              if (window.StudySnapAudio && typeof window.StudySnapAudio.pauseAll === 'function') {
                window.StudySnapAudio.pauseAll();
              }
            } else {
              recycleUi.expandedMediaIds.add(arcId);
            }
            renderRecycleBinBody();
          }
          return;
        }

        const restoreBtn = ev.target.closest('[data-recycle-restore]');
        if (restoreBtn) {
          const arcId = restoreBtn.getAttribute('data-recycle-restore');
          const targetItem = (recycleUi.items || []).find(function (it) { return it.archive_id === arcId; });
          if (!arcId) return;
          if (window.StudySnapAudio && typeof window.StudySnapAudio.pauseAll === 'function') {
            window.StudySnapAudio.pauseAll();
          }
          const out = await runWithLoading(restoreBtn, 'Đang khôi phục...', async function () {
            return await window.StudySnapStore.restoreFromRecycleBin(state, arcId);
          });
          if (!out || !out.ok) {
            alert((out && out.error) || 'Không thể khôi phục mục này. Vui lòng thử lại.');
            if (out && Array.isArray(out.expiredMediaUrls) && out.expiredMediaUrls.length > 0) {
              await loadRecycleBinData();
            }
            return;
          }
          showToast('Đã khôi phục "' + ((targetItem && targetItem.title) || 'dữ liệu') + '" thành công!');
          renderAll();
          await loadRecycleBinData();
          return;
        }

        const purgeBtn = ev.target.closest('[data-recycle-purge]');
        if (purgeBtn) {
          const arcId = purgeBtn.getAttribute('data-recycle-purge');
          const targetItem = (recycleUi.items || []).find(function (it) { return it.archive_id === arcId; });
          if (!arcId) return;
          const label = (targetItem && targetItem.title) || arcId;
          if (
            !window.confirm(
              'Cô có chắc muốn XÓA VĨNH VIỄN "' +
                label +
                '" khỏi Kho lưu trữ?\n\nDữ liệu và các tệp ghi âm/media liên quan (nếu không còn nơi nào dùng) sẽ bị xóa hoàn toàn và KHÔNG thể khôi phục.'
            )
          ) {
            return;
          }
          if (window.StudySnapAudio && typeof window.StudySnapAudio.pauseAll === 'function') {
            window.StudySnapAudio.pauseAll();
          }
          const out = await runWithLoading(purgeBtn, 'Đang xóa vĩnh viễn...', async function () {
            return await window.StudySnapStore.purgeRecycleBinItem(state, arcId);
          });
          if (!out || !out.ok) {
            alert((out && out.error) || 'Không thể xóa vĩnh viễn mục này. Vui lòng thử lại.');
            return;
          }
          showToast('Đã xóa vĩnh viễn "' + label + '".');
          renderAll();
          await loadRecycleBinData();
        }
      });
    }

    // Bộ lọc chọn Lớp học ở Tab 2
    const classFilter = document.getElementById('teacher-class-filter');
    if (classFilter) {
      classFilter.addEventListener('change', function () {
        ui.selectedClass = classFilter.value;
        ui.teacherDraftVoice = null;
        renderSummaryStats();
        renderGradingPanel();
        renderProgressMatrix();
      });
    }

    // Bộ lọc chọn Buổi học ở Tab 2 (Buổi 1, Buổi 2...)
    const sessionFilter = document.getElementById('teacher-grading-session-filter');
    if (sessionFilter) {
      sessionFilter.addEventListener('change', function () {
        ui.gradingSessionFilter = sessionFilter.value;
        ui.gradingPanelSession = ui.gradingSessionFilter === 'all' ? '' : ui.gradingSessionFilter;
        ui.matrixSessionFilter = ui.gradingSessionFilter;
        const filteredAsgs = getFilteredAssignments();
        if (filteredAsgs.length > 0 && !filteredAsgs.some(function (a) { return a.assignment_id === ui.gradingAssignmentId; })) {
          ui.gradingAssignmentId = filteredAsgs[0].assignment_id;
        }
        renderGradingPanel();
        renderProgressMatrix();
      });
    }

    // Nút Xóa BVN
    const btnDeleteAsg = document.getElementById('btn-delete-current-asg');
    if (btnDeleteAsg) {
      btnDeleteAsg.addEventListener('click', async function () {
        const asgToDelete = findAssignment(ui.gradingAssignmentId);
        if (!asgToDelete) {
          showToast('Chưa chọn BVN nào để xóa!');
          return;
        }
        const confirmDelete = window.confirm(
          'Chuyển BVN "' + asgToDelete.title + '" vào Kho lưu trữ?\n\n' +
          'Bài nộp và file ghi âm/video của học sinh vẫn được giữ lại trong Kho lưu trữ để cô khôi phục khi cần.'
        );
        if (!confirmDelete) return;

        await runWithLoading(btnDeleteAsg, 'Đang lưu trữ...', async function () {
          await window.StudySnapStore.deleteAssignment(state, asgToDelete.assignment_id);
        });
        showToast('Đã chuyển BVN "' + asgToDelete.title + '" vào Kho lưu trữ!');
        const remaining = getFilteredAssignments();
        ui.gradingAssignmentId = remaining[0] ? remaining[0].assignment_id : '';
        renderAll();
      });
    }

    // Bộ chọn Bài học đồng bộ ở Tab 3 (Từ vựng + Đề kiểm tra cuối buổi)
    const teacherLessonSelect = document.getElementById('teacher-lesson-select');
    if (teacherLessonSelect) {
      teacherLessonSelect.addEventListener('change', function () {
        ui.selectedLesson = teacherLessonSelect.value;
        ui.vocabFilter = teacherLessonSelect.value;
        renderContentAndExitLogsTab();
      });
    }

    // Modal Quản lý Trình độ & Chuyển nhanh đề vào trình độ
    const manageLevelsModal = document.getElementById('modal-manage-practice-levels');
    const btnManageLevels = document.getElementById('btn-manage-practice-levels');
    const btnCloseLevelsModal = document.getElementById('btn-close-levels-modal');
    const formAddLevel = document.getElementById('form-add-practice-level');
    const inputNewLevel = document.getElementById('input-new-practice-level');
    const levelAssignSearch = document.getElementById('level-assign-search');
    const levelAssignFilter = document.getElementById('level-assign-filter');
    const chkLevelSelectAll = document.getElementById('checkbox-level-select-all');
    const batchMoveTargetSel = document.getElementById('batch-move-level-target');
    const btnBatchMoveLevel = document.getElementById('btn-batch-move-level');

    const levelManagerUi = {
      editingLevelId: null,
      deletingLevelId: null,
      searchQuery: '',
      filterLevel: 'all',
      selectedExIds: new Set()
    };

    function closeManagePracticeLevelsModal() {
      if (manageLevelsModal) {
        manageLevelsModal.classList.remove('is-open', 'is-visible');
      }
    }

    function updateLevelBatchSelectionUi(visibleExIds) {
      const countEl = document.getElementById('level-selected-count');
      const selectedCnt = levelManagerUi.selectedExIds.size;
      if (countEl) countEl.textContent = String(selectedCnt);
      if (btnBatchMoveLevel) btnBatchMoveLevel.disabled = selectedCnt === 0;
      if (chkLevelSelectAll) {
        const list = visibleExIds || [];
        const allChecked = list.length > 0 && list.every(function (id) { return levelManagerUi.selectedExIds.has(id); });
        chkLevelSelectAll.checked = allChecked;
        chkLevelSelectAll.disabled = list.length === 0;
      }
    }

    function renderManagePracticeLevelsModal() {
      materializeImplicitPracticeLevelsIfNeeded();
      const levels = getConfiguredPracticeLevels();
      const allExSorted = sortPracticeExercisesNaturally(state.practiceExercises || []);
      const countByLevelLower = {};
      let unassignedCount = 0;

      allExSorted.forEach(function (ex) {
        const ln = String((ex && ex.level_name) || '').trim();
        if (!ln) {
          unassignedCount += 1;
        } else {
          const low = ln.toLowerCase();
          countByLevelLower[low] = (countByLevelLower[low] || 0) + 1;
        }
      });

      const totalCountEl = document.getElementById('practice-levels-total-count');
      if (totalCountEl) totalCountEl.textContent = String(levels.length);

      const listContainer = document.getElementById('practice-levels-list-container');
      if (listContainer) {
        if (levels.length === 0) {
          listContainer.innerHTML =
            '<div style="padding:16px;text-align:center;color:var(--color-muted-foreground);background:var(--bg);border-radius:var(--radius-md);border:1px dashed var(--color-border-soft);">Chưa có trình độ nào. Hãy nhập tên trình độ ở ô phía trên để thêm mới.</div>';
        } else {
          listContainer.innerHTML = levels.map(function (lvl, idx) {
            const cnt = countByLevelLower[String(lvl.level_name || '').trim().toLowerCase()] || 0;
            const isEditing = levelManagerUi.editingLevelId === lvl.level_id;
            const isDeleting = levelManagerUi.deletingLevelId === lvl.level_id;

            let mainHtml = '';
            let actionsHtml = '';
            if (isEditing) {
              mainHtml =
                '<input type="text" class="form-control" data-lvl-edit-input="' + escapeHtml(lvl.level_id) + '" value="' + escapeHtml(lvl.level_name) + '" maxlength="80" style="max-width:280px;height:36px;">';
              actionsHtml =
                '<button type="button" class="btn btn-primary btn-sm" data-lvl-save-edit="' + escapeHtml(lvl.level_id) + '">Lưu tên</button>' +
                '<button type="button" class="btn btn-outline btn-sm" data-lvl-cancel-edit="1">Hủy</button>';
            } else {
              mainHtml =
                '<span class="level-row-name">' + escapeHtml(lvl.level_name) + '</span>' +
                '<span class="practice-filter-summary-badge tabular-nums">' + cnt + ' bài</span>';
              actionsHtml =
                '<button type="button" class="btn btn-outline btn-sm" data-lvl-move="-1" data-lvl-id="' + escapeHtml(lvl.level_id) + '"' + (idx === 0 ? ' disabled' : '') + ' title="Đưa lên">↑</button>' +
                '<button type="button" class="btn btn-outline btn-sm" data-lvl-move="1" data-lvl-id="' + escapeHtml(lvl.level_id) + '"' + (idx === levels.length - 1 ? ' disabled' : '') + ' title="Đưa xuống">↓</button>' +
                '<button type="button" class="btn btn-outline btn-sm" data-lvl-edit="' + escapeHtml(lvl.level_id) + '">Sửa tên</button>' +
                '<button type="button" class="btn-danger-outline" data-lvl-ask-delete="' + escapeHtml(lvl.level_id) + '">Xóa</button>';
            }

            let deletePanelHtml = '';
            if (isDeleting) {
              const otherLvls = levels.filter(function (o) { return o.level_id !== lvl.level_id; });
              const fallbackOptions = '<option value="">Chưa xếp trình độ</option>' +
                otherLvls.map(function (o) {
                  return '<option value="' + escapeHtml(o.level_name) + '">Chuyển sang ' + escapeHtml(o.level_name) + '</option>';
                }).join('');
              deletePanelHtml =
                '<div class="level-row-delete-panel">' +
                  '<span>' +
                    (cnt > 0
                      ? 'Trình độ <strong>' + escapeHtml(lvl.level_name) + '</strong> đang có <strong>' + cnt + ' bài</strong>. Chọn nơi chuyển đề trước khi xóa:'
                      : 'Xác nhận xóa trình độ rỗng <strong>' + escapeHtml(lvl.level_name) + '</strong>?') +
                  '</span>' +
                  '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                    (cnt > 0
                      ? '<select class="form-control level-ex-inline-select" data-lvl-delete-fallback="' + escapeHtml(lvl.level_id) + '">' + fallbackOptions + '</select>'
                      : '') +
                    '<button type="button" class="btn btn-primary btn-sm" data-lvl-confirm-delete="' + escapeHtml(lvl.level_id) + '">Xác nhận xóa</button>' +
                    '<button type="button" class="btn btn-outline btn-sm" data-lvl-cancel-delete="1">Hủy</button>' +
                  '</div>' +
                '</div>';
            }

            return (
              '<div class="level-row-card" data-level-card-id="' + escapeHtml(lvl.level_id) + '">' +
                '<div class="level-row-main">' + mainHtml + '</div>' +
                '<div class="level-row-actions">' + actionsHtml + '</div>' +
                deletePanelHtml +
              '</div>'
            );
          }).join('');

          listContainer.querySelectorAll('[data-lvl-edit]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              levelManagerUi.editingLevelId = btn.getAttribute('data-lvl-edit');
              levelManagerUi.deletingLevelId = null;
              renderManagePracticeLevelsModal();
              const inp = listContainer.querySelector('[data-lvl-edit-input="' + levelManagerUi.editingLevelId + '"]');
              if (inp) { inp.focus(); inp.select(); }
            });
          });

          listContainer.querySelectorAll('[data-lvl-cancel-edit]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              levelManagerUi.editingLevelId = null;
              renderManagePracticeLevelsModal();
            });
          });

          listContainer.querySelectorAll('[data-lvl-save-edit]').forEach(function (btn) {
            btn.addEventListener('click', async function () {
              const lvlId = btn.getAttribute('data-lvl-save-edit');
              const inp = listContainer.querySelector('[data-lvl-edit-input="' + lvlId + '"]');
              const newName = inp ? inp.value.trim() : '';
              if (!newName) {
                showToast('Vui lòng nhập tên trình độ.');
                if (inp) inp.focus();
                return;
              }
              const oldLvlObj = levels.find(function (l) { return l.level_id === lvlId; });
              const oldName = oldLvlObj ? oldLvlObj.level_name : '';
              const res = await runWithLoading(btn, 'Đang lưu...', async function () {
                return await window.StudySnapStore.savePracticeLevel(state, {
                  level_id: lvlId,
                  level_name: newName,
                  sort_order: oldLvlObj ? oldLvlObj.sort_order : undefined
                });
              });
              if (res && res.ok === false) {
                showToast(res.error || 'Không thể cập nhật trình độ.');
                return;
              }
              if (oldName && ui.practiceLevelFilter === ('level:' + oldName)) {
                ui.practiceLevelFilter = 'level:' + newName;
              }
              levelManagerUi.editingLevelId = null;
              renderManagePracticeLevelsModal();
              renderTeacherPracticeTab();
              showToast('Đã cập nhật trình độ "' + newName + '"!');
            });
          });

          listContainer.querySelectorAll('[data-lvl-move]').forEach(function (btn) {
            btn.addEventListener('click', async function () {
              const lvlId = btn.getAttribute('data-lvl-id');
              const dir = parseInt(btn.getAttribute('data-lvl-move'), 10);
              const idx = levels.findIndex(function (l) { return l.level_id === lvlId; });
              const swapIdx = idx + dir;
              if (idx < 0 || swapIdx < 0 || swapIdx >= levels.length) return;
              const cur = levels[idx];
              const other = levels[swapIdx];
              const curOrd = Number(cur.sort_order || (idx + 1) * 10);
              const otherOrd = Number(other.sort_order || (swapIdx + 1) * 10);
              const finalCurOrd = curOrd === otherOrd ? (swapIdx + 1) * 10 : otherOrd;
              const finalOtherOrd = curOrd === otherOrd ? (idx + 1) * 10 : curOrd;
              await runWithLoading(btn, 'Đang sắp xếp...', async function () {
                await window.StudySnapStore.savePracticeLevel(state, { level_id: cur.level_id, level_name: cur.level_name, sort_order: finalCurOrd });
                await window.StudySnapStore.savePracticeLevel(state, { level_id: other.level_id, level_name: other.level_name, sort_order: finalOtherOrd });
              });
              renderManagePracticeLevelsModal();
              renderTeacherPracticeTab();
            });
          });

          listContainer.querySelectorAll('[data-lvl-ask-delete]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              levelManagerUi.deletingLevelId = btn.getAttribute('data-lvl-ask-delete');
              levelManagerUi.editingLevelId = null;
              renderManagePracticeLevelsModal();
            });
          });

          listContainer.querySelectorAll('[data-lvl-cancel-delete]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              levelManagerUi.deletingLevelId = null;
              renderManagePracticeLevelsModal();
            });
          });

          listContainer.querySelectorAll('[data-lvl-confirm-delete]').forEach(function (btn) {
            btn.addEventListener('click', async function () {
              const lvlId = btn.getAttribute('data-lvl-confirm-delete');
              const lvlObj = levels.find(function (l) { return l.level_id === lvlId; });
              const fbSel = listContainer.querySelector('[data-lvl-delete-fallback="' + lvlId + '"]');
              const fallbackName = fbSel ? String(fbSel.value || '').trim() : '';
              const res = await runWithLoading(btn, 'Đang xóa...', async function () {
                return await window.StudySnapStore.deletePracticeLevel(state, lvlId, fallbackName);
              });
              if (res && res.ok === false) {
                showToast(res.error || 'Không thể xóa trình độ.');
                return;
              }
              if (lvlObj && ui.practiceLevelFilter === ('level:' + lvlObj.level_name)) {
                ui.practiceLevelFilter = fallbackName ? ('level:' + fallbackName) : 'all';
              }
              levelManagerUi.deletingLevelId = null;
              renderManagePracticeLevelsModal();
              renderTeacherPracticeTab();
              showToast('Đã xóa trình độ "' + (lvlObj ? lvlObj.level_name : '') + '"!');
            });
          });
        }
      }

      // Sync dropdown filter & batch target inside quick-move panel
      if (levelAssignFilter) {
        const filterOpts = ['<option value="all">Tất cả đề (' + allExSorted.length + ')</option>']
          .concat(levels.map(function (l) {
            const cnt = countByLevelLower[String(l.level_name || '').trim().toLowerCase()] || 0;
            return '<option value="' + escapeHtml('level:' + l.level_name) + '">' + escapeHtml(l.level_name + ' (' + cnt + ')') + '</option>';
          }))
          .concat(['<option value="level:__unassigned__">Chưa xếp trình độ (' + unassignedCount + ')</option>']);
        levelAssignFilter.innerHTML = filterOpts.join('');
        const validFilter = levelManagerUi.filterLevel === 'all' ||
          levelManagerUi.filterLevel === 'level:__unassigned__' ||
          levels.some(function (l) { return ('level:' + l.level_name) === levelManagerUi.filterLevel; });
        if (!validFilter) levelManagerUi.filterLevel = 'all';
        levelAssignFilter.value = levelManagerUi.filterLevel;
      }

      if (batchMoveTargetSel) {
        const prevTarget = String(batchMoveTargetSel.value || '').trim();
        populatePracticeLevelSelectOptions(batchMoveTargetSel, prevTarget || (levels[0] ? levels[0].level_name : ''), '(Chưa xếp trình độ)');
      }

      const normQuery = normalizeComboSearchText(levelManagerUi.searchQuery);
      const filteredExercises = allExSorted.filter(function (ex) {
        if (levelManagerUi.filterLevel !== 'all') {
          if (inferPracticeLevelMeta(ex).key !== levelManagerUi.filterLevel) return false;
        }
        if (normQuery) {
          const hay = normalizeComboSearchText((ex.lesson_tag || '') + ' ' + (ex.title || '') + ' ' + (ex.level_name || ''));
          if (hay.indexOf(normQuery) === -1) return false;
        }
        return true;
      });

      const exListContainer = document.getElementById('practice-levels-exercises-list');
      const visibleIds = filteredExercises.map(function (e) { return e.exercise_id; });
      if (exListContainer) {
        if (filteredExercises.length === 0) {
          exListContainer.innerHTML = '<div style="padding:14px;text-align:center;color:var(--color-muted-foreground);">Không tìm thấy bài tập phù hợp.</div>';
        } else {
          exListContainer.innerHTML = filteredExercises.map(function (ex) {
            const checked = levelManagerUi.selectedExIds.has(ex.exercise_id) ? ' checked' : '';
            const curLvl = String(ex.level_name || '').trim();
            const optsHtml = levels.map(function (l) {
              const sel = l.level_name.toLowerCase() === curLvl.toLowerCase() ? ' selected' : '';
              return '<option value="' + escapeHtml(l.level_name) + '"' + sel + '>' + escapeHtml(l.level_name) + '</option>';
            }).join('') + '<option value=""' + (!curLvl ? ' selected' : '') + '>(Chưa xếp trình độ)</option>';
            return (
              '<div class="level-ex-item">' +
                '<label class="level-ex-check-wrap">' +
                  '<input type="checkbox" data-level-ex-check="' + escapeHtml(ex.exercise_id) + '"' + checked + '>' +
                  '<span class="level-ex-title" title="' + escapeHtml(ex.title || '') + '">' +
                    (ex.lesson_tag ? '[' + escapeHtml(ex.lesson_tag) + '] ' : '') +
                    escapeHtml(ex.title || 'Bài luyện tập') +
                  '</span>' +
                '</label>' +
                '<select class="form-control level-ex-inline-select" data-quick-move-ex-id="' + escapeHtml(ex.exercise_id) + '" aria-label="Đổi trình độ cho đề ' + escapeHtml(ex.title || '') + '">' +
                  optsHtml +
                '</select>' +
              '</div>'
            );
          }).join('');

          exListContainer.querySelectorAll('[data-level-ex-check]').forEach(function (chk) {
            chk.addEventListener('change', function () {
              const id = chk.getAttribute('data-level-ex-check');
              if (chk.checked) levelManagerUi.selectedExIds.add(id);
              else levelManagerUi.selectedExIds.delete(id);
              updateLevelBatchSelectionUi(visibleIds);
            });
          });

          exListContainer.querySelectorAll('[data-quick-move-ex-id]').forEach(function (sel) {
            sel.addEventListener('change', async function () {
              const exId = sel.getAttribute('data-quick-move-ex-id');
              const targetLvl = String(sel.value || '').trim();
              const res = await runWithLoading(sel, 'Đang chuyển...', async function () {
                return await window.StudySnapStore.moveExercisesPracticeLevel(state, [exId], targetLvl);
              });
              if (res && res.ok === false) {
                showToast(res.error || 'Không thể chuyển trình độ cho đề này.');
                return;
              }
              ensurePracticeFilterIncludesExercise(exId);
              renderManagePracticeLevelsModal();
              renderTeacherPracticeTab();
              showToast(targetLvl ? 'Đã chuyển đề vào trình độ "' + targetLvl + '"!' : 'Đã gỡ trình độ khỏi đề.');
            });
          });
        }
      }

      updateLevelBatchSelectionUi(visibleIds);
    }

    function openManagePracticeLevelsModal() {
      levelManagerUi.editingLevelId = null;
      levelManagerUi.deletingLevelId = null;
      levelManagerUi.selectedExIds.clear();
      renderManagePracticeLevelsModal();
      if (manageLevelsModal) {
        manageLevelsModal.classList.add('is-open', 'is-visible');
      }
      setTimeout(function () {
        if (inputNewLevel) inputNewLevel.focus();
      }, 60);
    }

    if (btnManageLevels) {
      btnManageLevels.addEventListener('click', openManagePracticeLevelsModal);
    }
    if (btnCloseLevelsModal) {
      btnCloseLevelsModal.addEventListener('click', closeManagePracticeLevelsModal);
    }
    if (manageLevelsModal) {
      manageLevelsModal.addEventListener('click', function (ev) {
        if (ev.target === manageLevelsModal) closeManagePracticeLevelsModal();
      });
    }
    if (formAddLevel) {
      formAddLevel.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        materializeImplicitPracticeLevelsIfNeeded();
        const name = inputNewLevel ? inputNewLevel.value.trim() : '';
        if (!name) {
          showToast('Vui lòng nhập tên trình độ mới.');
          if (inputNewLevel) inputNewLevel.focus();
          return;
        }
        const btnAdd = document.getElementById('btn-submit-add-practice-level');
        const res = await runWithLoading(btnAdd, 'Đang thêm...', async function () {
          return await window.StudySnapStore.savePracticeLevel(state, { level_name: name });
        });
        if (res && res.ok === false) {
          showToast(res.error || 'Không thể thêm trình độ.');
          return;
        }
        if (inputNewLevel) inputNewLevel.value = '';
        renderManagePracticeLevelsModal();
        renderTeacherPracticeTab();
        showToast('Đã thêm trình độ "' + name + '"!');
      });
    }
    if (levelAssignSearch) {
      levelAssignSearch.addEventListener('input', function () {
        levelManagerUi.searchQuery = levelAssignSearch.value || '';
        renderManagePracticeLevelsModal();
      });
    }
    if (levelAssignFilter) {
      levelAssignFilter.addEventListener('change', function () {
        levelManagerUi.filterLevel = levelAssignFilter.value || 'all';
        levelManagerUi.selectedExIds.clear();
        renderManagePracticeLevelsModal();
      });
    }
    if (chkLevelSelectAll) {
      chkLevelSelectAll.addEventListener('change', function () {
        const checkboxes = document.querySelectorAll('#practice-levels-exercises-list [data-level-ex-check]');
        checkboxes.forEach(function (chk) {
          const id = chk.getAttribute('data-level-ex-check');
          chk.checked = chkLevelSelectAll.checked;
          if (chkLevelSelectAll.checked) levelManagerUi.selectedExIds.add(id);
          else levelManagerUi.selectedExIds.delete(id);
        });
        const visibleIds = Array.from(checkboxes).map(function (c) { return c.getAttribute('data-level-ex-check'); });
        updateLevelBatchSelectionUi(visibleIds);
      });
    }
    if (btnBatchMoveLevel) {
      btnBatchMoveLevel.addEventListener('click', async function () {
        const ids = Array.from(levelManagerUi.selectedExIds);
        if (ids.length === 0) return;
        const targetLvl = batchMoveTargetSel ? String(batchMoveTargetSel.value || '').trim() : '';
        const res = await runWithLoading(btnBatchMoveLevel, 'Đang chuyển...', async function () {
          return await window.StudySnapStore.moveExercisesPracticeLevel(state, ids, targetLvl);
        });
        if (res && res.ok === false) {
          showToast(res.error || 'Không thể chuyển nhóm đề đã chọn.');
          return;
        }
        levelManagerUi.selectedExIds.clear();
        renderManagePracticeLevelsModal();
        renderTeacherPracticeTab();
        showToast(
          targetLvl
            ? 'Đã chuyển ' + ids.length + ' đề vào trình độ "' + targetLvl + '"!'
            : 'Đã gỡ trình độ khỏi ' + ids.length + ' đề!'
        );
      });
    }

    // Modal Giao bài cho lớp học
    function openAssignPracticeModal(ex) {
      if (!ex) return;
      const modal = document.getElementById('modal-assign-practice');
      const titleInp = document.getElementById('assign-practice-title');
      const classSel = document.getElementById('assign-practice-class');
      const dueInp = document.getElementById('assign-practice-due');
      const noteInp = document.getElementById('assign-practice-note');
      const form = document.getElementById('form-assign-practice-to-class');

      if (titleInp) titleInp.value = (ex.lesson_tag ? '[' + ex.lesson_tag + '] ' : '') + ex.title;

      if (classSel) {
        const availableClasses = getAvailableClasses();
        let suggestedClass = '';
        if (ui.practiceClassFilter && ui.practiceClassFilter.indexOf('class:') === 0) {
          suggestedClass = ui.practiceClassFilter.slice(6).trim();
        }
        if (!suggestedClass) {
          const lvlShort = inferPracticeLevelMeta(ex).shortLabel.replace(/\s+/g, '').toLowerCase();
          suggestedClass = availableClasses.find(function (cls) {
            return String(cls || '').replace(/\s+/g, '').toLowerCase().indexOf(lvlShort) !== -1;
          }) || '';
        }
        if (!suggestedClass && ui.selectedClass && ui.selectedClass !== 'all') {
          suggestedClass = ui.selectedClass;
        }
        const opts = ['<option value="all">Tất cả các lớp học (' + state.students.length + ' học sinh)</option>'];
        availableClasses.forEach(function (cls) {
          const countInClass = state.students.filter(function (s) { return (s.class_name || '').trim() === cls; }).length;
          const sel = (cls === suggestedClass) ? ' selected' : '';
          opts.push('<option value="' + escapeHtml(cls) + '"' + sel + '>' + escapeHtml(cls) + ' (' + countInClass + ' HS)</option>');
        });
        classSel.innerHTML = opts.join('');
      }

      if (dueInp && !dueInp.value) {
        const now = new Date();
        now.setDate(now.getDate() + 3);
        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = now.getFullYear();
        dueInp.value = day + '/' + month + '/' + year;
      }

      if (noteInp && !noteInp.value) {
        noteInp.value = 'Làm bài luyện tập cuối buổi cẩn thận, mục tiêu đạt từ ' + ((ex.thresholds && ex.thresholds.good) || 25) + ' điểm trở lên nhé các em!';
      }

      renderAssignModalActiveDeliveries(ex);

      if (form) {
        form.setAttribute('data-target-ex-id', ex.exercise_id);
      }

      if (modal) {
        modal.classList.add('is-open', 'is-visible');
      }
    }

    function closeAssignPracticeModal() {
      const modal = document.getElementById('modal-assign-practice');
      if (modal) {
        modal.classList.remove('is-open', 'is-visible');
      }
    }

    const btnAssignPracticeTop = document.getElementById('btn-assign-practice-to-class');
    if (btnAssignPracticeTop) {
      btnAssignPracticeTop.addEventListener('click', function () {
        const ex = getActivePracticeExercise();
        if (ex) {
          openAssignPracticeModal(ex);
        } else {
          showToast('Vui lòng tạo hoặc chọn một bài tập trước khi giao cho lớp!');
        }
      });
    }

    function openTeacherStudentPreview(opts) {
      const options = opts || {};
      let targetTab = options.tab || '';
      if (!targetTab) {
        if (ui.activeTab === 'grading') targetTab = 'homework';
        else if (ui.activeTab === 'content') targetTab = 'vocabulary';
        else targetTab = 'practice';
      }

      const params = new URLSearchParams();
      params.set('preview', 'student');
      params.set('tab', targetTab);

      let chosenClass = String(options.className || '').trim();

      if (targetTab === 'practice') {
        const ex = options.exercise || getActivePracticeExercise();
        if (ex && ex.exercise_id) {
          if (ui.activeTab === 'practice' && ui.practiceCurrentView === 'builder') {
            collectExerciseFromDom();
          }
          const isDirty = isPracticeExerciseDirty(ex.exercise_id);
          try {
            const draftKey = 'studysnap_teacher_preview_draft_' + ex.exercise_id;
            if (isDirty) {
              localStorage.setItem(
                draftKey,
                JSON.stringify({
                  savedAt: Date.now(),
                  isUnsaved: true,
                  exercise: JSON.parse(JSON.stringify(ex))
                })
              );
            } else {
              localStorage.removeItem(draftKey);
            }
          } catch (e) {
            // ignore storage errors
          }
          params.set('ex', ex.exercise_id);

          if (!chosenClass) {
            const filterCls = String(ui.practiceClassFilter || '').trim();
            if (filterCls && filterCls !== 'all' && filterCls !== 'unassigned' && filterCls !== 'assigned') {
              chosenClass = filterCls;
            } else {
              const deliveries = getExerciseDeliveries(ex.exercise_id).active;
              const specificDelivery = deliveries.find(function (d) {
                const c = String(d && d.class_name || '').trim();
                return c && c.toLowerCase() !== 'all' && c.toLowerCase() !== 'unassigned';
              });
              if (specificDelivery) {
                chosenClass = String(specificDelivery.class_name).trim();
              } else {
                chosenClass = '__all__';
              }
            }
          }
        }
      } else if (targetTab === 'homework') {
        const asgId = String(options.assignmentId || ui.gradingAssignmentId || '').trim();
        if (asgId) params.set('asg', asgId);
        if (!chosenClass) {
          const selCls = String(ui.selectedClass || '').trim();
          if (selCls && selCls.toLowerCase() !== 'all') {
            chosenClass = selCls;
          } else if (asgId) {
            const foundAsg = (state.assignments || []).find(function (a) {
              return String(a.assignment_id) === asgId;
            });
            const aCls = foundAsg ? String(foundAsg.class_name || '').trim() : '';
            chosenClass = (aCls && aCls.toLowerCase() !== 'all' && aCls.toLowerCase() !== 'unassigned') ? aCls : '__all__';
          }
        }
      } else if (targetTab === 'vocabulary') {
        const activeLesson = String(
          options.lessonId ||
          (window.StudySnapVocabSuite && typeof window.StudySnapVocabSuite.getActiveSource === 'function'
            ? window.StudySnapVocabSuite.getActiveSource()
            : '') ||
          ui.selectedLesson ||
          ''
        ).trim();
        if (activeLesson) params.set('lesson', activeLesson);
        if (!chosenClass) {
          const selCls = String(ui.selectedClass || '').trim();
          chosenClass = (selCls && selCls.toLowerCase() !== 'all') ? selCls : '__all__';
        }
      }

      if (chosenClass) {
        params.set('class', chosenClass);
      }

      const previewUrl = 'student.html?' + params.toString();
      const win = window.open(previewUrl, '_blank');
      if (!win) {
        window.location.href = previewUrl;
      }
    }

    const btnHeaderPreviewStudent = document.getElementById('btn-teacher-preview-student');
    if (btnHeaderPreviewStudent) {
      btnHeaderPreviewStudent.addEventListener('click', function () {
        openTeacherStudentPreview({});
      });
    }

    const btnPreviewPracticeAsStudent = document.getElementById('btn-preview-practice-as-student');
    if (btnPreviewPracticeAsStudent) {
      btnPreviewPracticeAsStudent.addEventListener('click', function () {
        const ex = getActivePracticeExercise();
        if (!ex) {
          showToast('Vui lòng chọn hoặc tạo một bài tập trước khi xem thử!');
          return;
        }
        openTeacherStudentPreview({ tab: 'practice', exercise: ex });
      });
    }

    const btnPreviewBvnAsStudent = document.getElementById('btn-preview-bvn-as-student');
    if (btnPreviewBvnAsStudent) {
      btnPreviewBvnAsStudent.addEventListener('click', function () {
        openTeacherStudentPreview({ tab: 'homework', assignmentId: ui.gradingAssignmentId });
      });
    }

    const btnPreviewVocabAsStudent = document.getElementById('btn-preview-vocab-as-student');
    if (btnPreviewVocabAsStudent) {
      btnPreviewVocabAsStudent.addEventListener('click', function () {
        openTeacherStudentPreview({ tab: 'vocabulary' });
      });
    }

    const btnCloseAssignModal = document.getElementById('btn-close-assign-modal');
    if (btnCloseAssignModal) btnCloseAssignModal.addEventListener('click', closeAssignPracticeModal);

    const btnCancelAssignModal = document.getElementById('btn-cancel-assign-modal');
    if (btnCancelAssignModal) btnCancelAssignModal.addEventListener('click', closeAssignPracticeModal);

    const formAssignPractice = document.getElementById('form-assign-practice-to-class');
    if (formAssignPractice) {
      formAssignPractice.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        const targetExId = formAssignPractice.getAttribute('data-target-ex-id');
        const ex = (state.practiceExercises || []).find(function (e) { return e.exercise_id === targetExId; }) || getActivePracticeExercise();
        if (!ex) return;

        const submitBtn = formAssignPractice.querySelector('button[type="submit"]');
        const classVal = document.getElementById('assign-practice-class').value;
        const dueVal = document.getElementById('assign-practice-due').value.trim();
        const noteVal = document.getElementById('assign-practice-note').value.trim();

        const targetLower = String(classVal || '').trim().toLowerCase();
        const existingActive = getExerciseDeliveries(ex.exercise_id).active.find(function (a) {
          return String(a.class_name || '').trim().toLowerCase() === targetLower;
        });
        if (existingActive) {
          showToast('Đề này hiện đã được giao cho "' + (classVal === 'all' ? 'Tất cả các lớp' : classVal) + '" rồi!');
          return;
        }

        const draftSyncRes = await flushPendingPracticeDraft(ex, submitBtn);
        if (draftSyncRes && draftSyncRes.ok === false) {
          alert(draftSyncRes.error || 'Không thể đồng bộ thay đổi đề lên máy chủ trước khi giao bài. Vui lòng thử lại.');
          return;
        }

        const formattedAsgTitle = window.StudySnapStore.formatPracticeAssignmentTitle
          ? window.StudySnapStore.formatPracticeAssignmentTitle(ex.title)
          : 'Luyện tập cuối buổi: ' + ex.title.replace(/^(?:Bài tập luyện tập cuối bài|Bài luyện tập cuối buổi)\s*—\s*/i, '');
        const newAsg = {
          assignment_id: 'ASG_PRAC_' + Date.now(),
          title: formattedAsgTitle,
          lesson_tag: ex.lesson_tag || 'Bài tập',
          lesson_id: slugifyLessonId(ex.lesson_tag || ex.title || 'bai-1'),
          due_date: dueVal || '20/11/2026',
          description: noteVal || 'Làm bài kiểm tra luyện tập cuối buổi trực tiếp trên hệ thống.',
          require_media: 'practice',
          exercise_id: ex.exercise_id,
          class_name: classVal
        };

        if (!Array.isArray(state.assignments)) state.assignments = [];
        state.assignments.push(newAsg);
        const prevGradingAsgId = ui.gradingAssignmentId;
        ui.gradingAssignmentId = newAsg.assignment_id;
        window.StudySnapStore.saveState(state);

        const res = await runWithLoading(submitBtn, 'Đang giao bài...', async function () {
          return await window.StudySnapStore.syncPostToGas(state, {
            action: 'addAssignment',
            assignment_id: newAsg.assignment_id,
            title: newAsg.title,
            lesson_tag: newAsg.lesson_tag,
            lesson_id: newAsg.lesson_id,
            due_date: newAsg.due_date,
            description: newAsg.description,
            class_name: newAsg.class_name,
            require_media: 'practice',
            exercise_id: newAsg.exercise_id
          });
        });

        if (!res || !res.ok) {
          state.assignments = state.assignments.filter(function (a) { return a.assignment_id !== newAsg.assignment_id; });
          ui.gradingAssignmentId = prevGradingAsgId;
          window.StudySnapStore.saveState(state);
          alert((res && res.error) || 'Không thể giao bài lúc này. Vui lòng thử lại.');
          return;
        }

        closeAssignPracticeModal();
        renderAll();
        showToast('Đã giao bài "' + ex.title + '" cho ' + (classVal === 'all' ? 'tất cả các lớp' : classVal) + ' thành công!');
      });
    }

    // Chọn học sinh & bài tập cần chữa
    const gradeStudentSelect = document.getElementById('grade-student-select');
    if (gradeStudentSelect) {
      gradeStudentSelect.addEventListener('change', function () {
        ui.gradingStudentId = gradeStudentSelect.value;
        resetGradingDraftInputs();
        renderGradingPanel();
      });
    }

    const gradeSessionSelect = document.getElementById('grade-session-select');
    if (gradeSessionSelect) {
      gradeSessionSelect.addEventListener('change', function () {
        ui.gradingPanelSession = gradeSessionSelect.value || 'all';
        const filteredSts = getFilteredStudents();
        const activeSt = findStudent(ui.gradingStudentId) || filteredSts[0];
        const pool = getFilteredAssignments().filter(function (a) {
          return ui.gradingPanelSession === 'all' || (a.session_tag || 'Buổi 1').trim() === ui.gradingPanelSession;
        });
        if (pool.length > 0) {
          const picked = pickSmartAssignmentInList(pool, activeSt);
          if (picked) ui.gradingAssignmentId = picked.assignment_id;
        }
        resetGradingDraftInputs();
        renderGradingPanel();
      });
    }

    const gradeAssignmentSelect = document.getElementById('grade-assignment-select');
    if (gradeAssignmentSelect) {
      gradeAssignmentSelect.addEventListener('change', function () {
        ui.gradingAssignmentId = gradeAssignmentSelect.value;
        const chosen = findAssignment(ui.gradingAssignmentId);
        if (chosen && ui.gradingPanelSession !== 'all') {
          ui.gradingPanelSession = (chosen.session_tag || 'Buổi 1').trim();
        }
        resetGradingDraftInputs();
        renderGradingPanel();
      });
    }

    const scoreInputEl = document.getElementById('teacher-score-input');
    if (scoreInputEl) {
      scoreInputEl.addEventListener('input', function () {
        if (scoreInputEl.dataset) scoreInputEl.dataset.userEdited = '1';
      });
    }
    const commentInputEl = document.getElementById('teacher-comment-input');
    if (commentInputEl) {
      commentInputEl.addEventListener('input', function () {
        if (commentInputEl.dataset) commentInputEl.dataset.userEdited = '1';
      });
    }

    const voicePreviewEl = document.getElementById('teacher-voice-preview');
    if (voicePreviewEl) {
      voicePreviewEl.addEventListener('click', async function (ev) {
        const discardBtn = ev.target && ev.target.closest ? ev.target.closest('#btn-discard-teacher-draft-voice') : null;
        if (discardBtn) {
          const draftId = ui.teacherDraftVoice && ui.teacherDraftVoice.historyId ? ui.teacherDraftVoice.historyId : '';
          ui.teacherDraftVoice = null;
          if (draftId) {
            ui.lastDiscardedVoiceId = draftId;
            if (window.StudySnapVoiceHistory) {
              await window.StudySnapVoiceHistory.markStatus(draftId, 'discarded');
            }
          }
          const timerEl = document.getElementById('teacher-record-timer');
          if (timerEl) timerEl.textContent = '00:00';
          renderGradingPanel();
          showToast('Đã hủy bản thu âm nháp (vẫn lưu trong Lịch sử Voice để khôi phục nếu cần).');
          return;
        }
        const undoBtn = ev.target && ev.target.closest ? ev.target.closest('#btn-undo-discard-teacher-voice') : null;
        if (undoBtn && ui.lastDiscardedVoiceId) {
          await restoreTeacherVoiceFromHistory(ui.lastDiscardedVoiceId);
          return;
        }
        const openHistBtn = ev.target && ev.target.closest ? ev.target.closest('#btn-open-voice-history-inline') : null;
        if (openHistBtn) {
          ui.voiceHistoryOpen = true;
          renderTeacherVoiceHistoryPanel();
        }
      });
    }

    const voiceHistorySlotEl = document.getElementById('teacher-voice-history-slot');
    if (voiceHistorySlotEl) {
      voiceHistorySlotEl.addEventListener('click', async function (ev) {
        const toggleBtn = ev.target && ev.target.closest ? ev.target.closest('#btn-toggle-teacher-voice-history') : null;
        if (toggleBtn) {
          ui.voiceHistoryOpen = !ui.voiceHistoryOpen;
          renderTeacherVoiceHistoryPanel();
          return;
        }
        const filterBtn = ev.target && ev.target.closest ? ev.target.closest('[data-vh-filter]') : null;
        if (filterBtn) {
          ui.voiceHistoryFilter = filterBtn.getAttribute('data-vh-filter') || 'all';
          renderTeacherVoiceHistoryPanel();
          return;
        }
        const restoreBtn = ev.target && ev.target.closest ? ev.target.closest('[data-restore-voice-history]') : null;
        if (restoreBtn) {
          const histId = restoreBtn.getAttribute('data-restore-voice-history');
          await restoreTeacherVoiceFromHistory(histId);
          return;
        }
        const delBtn = ev.target && ev.target.closest ? ev.target.closest('[data-delete-voice-history]') : null;
        if (delBtn && window.StudySnapVoiceHistory) {
          const histId = delBtn.getAttribute('data-delete-voice-history');
          if (ui.lastDiscardedVoiceId === histId) ui.lastDiscardedVoiceId = null;
          await window.StudySnapVoiceHistory.removeTake(histId);
          renderGradingPanel();
          showToast('Đã xóa bản thu khỏi lịch sử.');
          return;
        }
        const clearBtn = ev.target && ev.target.closest ? ev.target.closest('#btn-clear-teacher-voice-history') : null;
        if (clearBtn && window.StudySnapVoiceHistory) {
          if (!confirm('Xóa toàn bộ lịch sử các bản thu Voice đã lưu trên trình duyệt này?')) return;
          ui.lastDiscardedVoiceId = null;
          await window.StudySnapVoiceHistory.clearAll();
          renderGradingPanel();
          showToast('Đã dọn sạch Lịch sử Voice.');
        }
      });
    }

    // Giáo viên thu âm phản hồi bằng giọng nói (Voice Feedback)
    const btnTeacherRecord = document.getElementById('btn-teacher-record-voice');
    const teacherRecordTimer = document.getElementById('teacher-record-timer');
    const teacherRecorderBar = document.getElementById('teacher-recorder-bar');
    if (btnTeacherRecord) {
      btnTeacherRecord.addEventListener('click', function () {
        if (!ui.isTeacherRecording) {
          ui.isTeacherRecording = true;
          const recStudent = findStudent(ui.gradingStudentId);
          const recAsg = findAssignment(ui.gradingAssignmentId);
          const recMeta = {
            studentId: ui.gradingStudentId || '',
            studentName: recStudent ? recStudent.full_name : '',
            assignmentId: ui.gradingAssignmentId || '',
            assignmentTitle: recAsg ? (recAsg.lesson_tag || recAsg.title || '') : '',
            submissionId: ui.gradingSubmissionId || ''
          };
          ui.activeTeacherRecordingMeta = recMeta;
          btnTeacherRecord.textContent = 'Dừng thu Voice';
          if (teacherRecorderBar) teacherRecorderBar.classList.add('is-recording');
          window.StudySnapAudio.startRecording(
            function (timeStr) {
              if (teacherRecordTimer) teacherRecordTimer.textContent = timeStr;
            },
            async function (result) {
              ui.isTeacherRecording = false;
              ui.activeTeacherRecordingMeta = null;
              btnTeacherRecord.disabled = false;
              btnTeacherRecord.textContent = 'Thu âm phản hồi Voice';
              if (teacherRecorderBar) teacherRecorderBar.classList.remove('is-recording');

              const sameTarget =
                String(ui.gradingStudentId || '') === String(recMeta.studentId || '') &&
                String(ui.gradingAssignmentId || '') === String(recMeta.assignmentId || '');

              if (sameTarget && ui.teacherDraftVoice && ui.teacherDraftVoice.historyId && window.StudySnapVoiceHistory) {
                await window.StudySnapVoiceHistory.markStatus(ui.teacherDraftVoice.historyId, 'replaced');
              }

              let savedTake = null;
              if (window.StudySnapVoiceHistory) {
                savedTake = await window.StudySnapVoiceHistory.addTake({
                  studentId: recMeta.studentId,
                  studentName: recMeta.studentName,
                  assignmentId: recMeta.assignmentId,
                  assignmentTitle: recMeta.assignmentTitle,
                  submissionId: recMeta.submissionId,
                  duration: result.duration,
                  mimeType: result.mimeType,
                  sizeKB: result.sizeKB,
                  dataUrl: result.dataUrl,
                  status: sameTarget ? 'draft' : 'draft_switched'
                });
              }

              if (sameTarget) {
                ui.teacherDraftVoice = {
                  dataUrl: result.dataUrl,
                  mimeType: result.mimeType,
                  duration: result.duration,
                  historyId: savedTake ? savedTake.id : ''
                };
                ui.lastDiscardedVoiceId = null;
                renderGradingPanel();
                showToast(
                  result.trimmedSeconds >= 1
                    ? 'Đã thu Voice, lọc tạp âm & cắt ' + result.trimmedSeconds + 's khoảng trống (' + result.duration + ')!'
                    : 'Đã thu âm & lọc tạp âm Voice (' + result.duration + ')!'
                );
              } else {
                renderTeacherVoiceHistoryPanel();
                showToast(
                  'Đã lưu bản thu Voice cho ' + (recMeta.studentName || 'học sinh trước') + ' (' + result.duration + ') vào Lịch sử Voice!'
                );
              }
            },
            function (errMsg) {
              ui.isTeacherRecording = false;
              ui.activeTeacherRecordingMeta = null;
              btnTeacherRecord.disabled = false;
              btnTeacherRecord.textContent = 'Thu âm phản hồi Voice';
              if (teacherRecorderBar) teacherRecorderBar.classList.remove('is-recording');
              showToast(errMsg);
            }
          );
        } else {
          btnTeacherRecord.disabled = true;
          btnTeacherRecord.textContent = 'Đang lọc tạp âm...';
          window.StudySnapAudio.stopRecording();
        }
      });
    }

    function getActiveGradingSourceSnapshot() {
      const asg = findAssignment(ui.gradingAssignmentId);
      const st = findStudent(ui.gradingStudentId);
      const scoreInput = document.getElementById('teacher-score-input');
      const commentInput = document.getElementById('teacher-comment-input');
      const scoreVal = scoreInput ? scoreInput.value.trim() : '';
      const rawCommentVal = commentInput ? commentInput.value.trim() : '';

      const sub = findSubmissionById(ui.gradingAssignmentId, ui.gradingStudentId, ui.gradingSubmissionId);
      const targetKey = ui.gradingAssignmentId + ':' + ui.gradingStudentId + ':' + (sub ? sub.submission_id : 'none');
      const existingComment = (sub && sub.teacher_comment) ? String(sub.teacher_comment) : '';
      const existingScore = (sub && sub.score !== undefined && sub.score !== null) ? String(sub.score) : '';
      const userEditedThisComment = Boolean(
        commentInput && commentInput.dataset && commentInput.dataset.loadedSubKey === targetKey && commentInput.dataset.userEdited === '1'
      );
      const resolvedComment = rawCommentVal !== ''
        ? rawCommentVal
        : (userEditedThisComment ? '' : existingComment);
      const allowClearComment = Boolean(existingComment && userEditedThisComment && rawCommentVal === '');
      const resolvedScore = scoreVal !== '' ? scoreVal : existingScore;

      const existingRealVoiceUrl = isRealTeacherVoiceUrl(sub && sub.teacher_voice_url)
        ? String(sub.teacher_voice_url).trim()
        : '';
      const existingRealVoiceDur = existingRealVoiceUrl && sub && sub.teacher_voice_duration
        ? String(sub.teacher_voice_duration).trim()
        : '';

      const draftVoice = ui.teacherDraftVoice;
      const hasVoiceUpload = Boolean(draftVoice && draftVoice.dataUrl);
      const voiceUrl = hasVoiceUpload ? draftVoice.dataUrl : existingRealVoiceUrl;
      const voiceDur = hasVoiceUpload ? (draftVoice.duration || '') : existingRealVoiceDur;

      return {
        asg: asg,
        st: st,
        sub: sub,
        existingComment: existingComment,
        existingScore: existingScore,
        scoreVal: scoreVal,
        resolvedScore: resolvedScore,
        rawCommentVal: rawCommentVal,
        resolvedComment: resolvedComment,
        allowClearComment: allowClearComment,
        existingRealVoiceUrl: existingRealVoiceUrl,
        existingRealVoiceDur: existingRealVoiceDur,
        draftVoice: draftVoice,
        hasVoiceUpload: hasVoiceUpload,
        voiceUrl: voiceUrl,
        voiceDur: voiceDur
      };
    }

    async function submitTeacherFeedback(forceResubmitRequired, triggerBtn) {
      const snap = getActiveGradingSourceSnapshot();
      const nowStr = new Date().toLocaleString('vi-VN');
      let sub = snap.sub;
      const isResubmitReq = Boolean(forceResubmitRequired);
      const targetStatus = isResubmitReq ? 'resubmit_required' : 'graded';
      const allowClearComment = snap.allowClearComment;
      const resolvedScore = snap.resolvedScore;
      const draftVoice = snap.draftVoice;
      const hasVoiceUpload = snap.hasVoiceUpload;
      const voiceUrl = snap.voiceUrl;
      const voiceDur = snap.voiceDur;
      let resolvedComment = snap.resolvedComment;

      if (isResubmitReq && resolvedComment === '' && !hasVoiceUpload && !snap.existingRealVoiceUrl && resolvedScore === '') {
        resolvedComment = 'Cô yêu cầu em luyện lại và nộp lại bài tập này nhé.';
      }

      if (!isResubmitReq && !hasVoiceUpload && !snap.existingRealVoiceUrl && resolvedComment === '' && resolvedScore === '') {
        showToast('Vui lòng nhập điểm, nhận xét hoặc tự thu âm Voice Feedback trước khi lưu!');
        return;
      }

      if (!ui.gradingAssignmentId || !ui.gradingStudentId) {
        showToast('Vui lòng chọn học sinh và BVN trước khi gửi!');
        return;
      }

      const prevSubSnapshot = sub ? JSON.parse(JSON.stringify(sub)) : null;
      let createdNewSub = false;

      if (sub) {
        sub.status = targetStatus;
        sub.score = resolvedScore;
        sub.teacher_comment = resolvedComment;
        sub.teacher_voice_url = voiceUrl;
        sub.teacher_voice_duration = voiceDur;
        sub.graded_at = nowStr;
      } else {
        createdNewSub = true;
        sub = {
          submission_id: 'SUB_' + Date.now(),
          assignment_id: ui.gradingAssignmentId,
          student_id: ui.gradingStudentId,
          attempt_number: 1,
          submitted_at: nowStr,
          student_note: '',
          media_type: 'audio',
          media_url: '',
          media_duration: '',
          status: targetStatus,
          score: resolvedScore,
          teacher_comment: resolvedComment,
          teacher_voice_url: voiceUrl,
          teacher_voice_duration: voiceDur,
          graded_at: nowStr
        };
        state.submissions.push(sub);
        ui.gradingSubmissionId = sub.submission_id;
      }

      window.StudySnapStore.saveState(state);

      let syncRes = null;
      await runWithLoading(
        triggerBtn,
        isResubmitReq
          ? 'Đang gửi yêu cầu nộp lại...'
          : (hasVoiceUpload ? 'Đang tải Voice & lưu...' : 'Đang lưu phản hồi...'),
        async function () {
          syncRes = await window.StudySnapStore.syncPostToGas(state, {
            action: 'saveTeacherFeedback',
            submission_id: createdNewSub ? '' : sub.submission_id,
            assignment_id: ui.gradingAssignmentId,
            student_id: ui.gradingStudentId,
            status: targetStatus,
            score: sub.score,
            teacher_comment: sub.teacher_comment,
            allow_clear_comment: allowClearComment,
            teacher_voice_duration: voiceDur,
            teacher_voice_base64: hasVoiceUpload ? draftVoice.dataUrl : '',
            teacher_voice_mime_type: hasVoiceUpload ? draftVoice.mimeType : ''
          });
        },
        hasVoiceUpload
          ? {
              title: 'Đang lưu nhận xét & bản thu Voice Feedback...',
              desc: 'Hệ thống đang tải tệp âm thanh chữa bài lên máy chủ.'
            }
          : null
      );

      if (syncRes && syncRes.ok === false) {
        if (createdNewSub) {
          const idx = state.submissions.indexOf(sub);
          if (idx !== -1) state.submissions.splice(idx, 1);
        } else if (prevSubSnapshot) {
          Object.keys(sub).forEach(function (k) { delete sub[k]; });
          Object.assign(sub, prevSubSnapshot);
        }
        ui.teacherDraftVoice = draftVoice;
        window.StudySnapStore.saveState(state);
        showToast(syncRes.error || 'Chưa lưu được lên máy chủ — dữ liệu nhận xét và bản thu vẫn được giữ nguyên!');
        return;
      }

      if (syncRes && syncRes.submission) {
        if (syncRes.submission.submission_id) {
          sub.submission_id = syncRes.submission.submission_id;
          ui.gradingSubmissionId = sub.submission_id;
        }
        if (syncRes.submission.status) sub.status = syncRes.submission.status;
        if (syncRes.submission.attempt_number) sub.attempt_number = Math.max(1, Number(syncRes.submission.attempt_number) || 1);
        if (syncRes.submission.teacher_voice_url) sub.teacher_voice_url = syncRes.submission.teacher_voice_url;
        if (syncRes.submission.teacher_comment !== undefined) sub.teacher_comment = syncRes.submission.teacher_comment;
        if (syncRes.submission.graded_at) sub.graded_at = syncRes.submission.graded_at;
        if (syncRes.submission.score !== undefined) sub.score = syncRes.submission.score;
        window.StudySnapStore.saveState(state);
      }

      if (hasVoiceUpload && draftVoice && draftVoice.historyId && window.StudySnapVoiceHistory) {
        await window.StudySnapVoiceHistory.markStatus(draftVoice.historyId, 'saved');
      }
      ui.teacherDraftVoice = null;
      resetGradingDraftInputs();
      renderAll();
      const st = findStudent(ui.gradingStudentId);
      if (isResubmitReq) {
        showToast('Đã gửi yêu cầu nộp lại BVN cho ' + (st ? st.full_name : 'học sinh') + '!');
      } else {
        showToast(
          hasVoiceUpload
            ? 'Đã lưu nhận xét & Voice Feedback tự thu cho ' + (st ? st.full_name : '') + '!'
            : 'Đã lưu điểm & nhận xét cho ' + (st ? st.full_name : '') + '!'
        );
      }
    }

    // Giáo viên lưu chấm bài & phản hồi (chỉ lưu Voice khi giáo viên tự thu, tuyệt đối bảo toàn feedback cũ)
    const teacherGradingForm = document.getElementById('teacher-grading-form');
    if (teacherGradingForm) {
      teacherGradingForm.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        const submitBtn = teacherGradingForm.querySelector('button[type="submit"]');
        await submitTeacherFeedback(false, submitBtn);
      });
    }

    const btnRequestResubmit = document.getElementById('btn-teacher-request-resubmit');
    if (btnRequestResubmit) {
      btnRequestResubmit.addEventListener('click', async function () {
        await submitTeacherFeedback(true, btnRequestResubmit);
      });
    }

    // Copy file chữa Voice & lời nhận xét BVN sang các bạn khác cùng lớp
    const btnOpenCopyFeedback = document.getElementById('btn-open-copy-feedback');
    const copyFeedbackModal = document.getElementById('modal-copy-teacher-feedback');
    const btnCloseCopyFeedbackModal = document.getElementById('btn-close-copy-feedback-modal');
    const btnCancelCopyFeedback = document.getElementById('btn-cancel-copy-feedback');
    const copyFeedbackForm = document.getElementById('copy-feedback-form');
    const btnCopyFbSelectPending = document.getElementById('btn-copy-fb-select-pending');
    const btnCopyFbSelectAll = document.getElementById('btn-copy-fb-select-all');
    const btnCopyFbClearAll = document.getElementById('btn-copy-fb-clear-all');
    let activeCopySnap = null;

    function closeCopyFeedbackModal() {
      if (copyFeedbackModal) copyFeedbackModal.classList.remove('is-open');
      activeCopySnap = null;
    }

    function openCopyFeedbackModal() {
      const snap = getActiveGradingSourceSnapshot();
      if (!snap.asg || !snap.st) {
        showToast('Hãy chọn học sinh và BVN cần copy trước.');
        return;
      }
      if (!snap.resolvedComment && !snap.voiceUrl) {
        showToast('Bạn hiện tại chưa có lời nhận xét hoặc file Voice Feedback để sao chép.');
        return;
      }

      const srcClass = String(snap.st.class_name || '').trim();
      const classmates = (state.students || []).filter(function (s) {
        return (
          s &&
          s.student_id !== snap.st.student_id &&
          String(s.class_name || '').trim() === srcClass
        );
      });
      if (classmates.length === 0) {
        showToast('Lớp ' + (srcClass || 'hiện tại') + ' chưa có học sinh nào khác để sao chép.');
        return;
      }

      activeCopySnap = snap;

      const summaryBox = document.getElementById('copy-fb-source-summary');
      const chkComment = document.getElementById('copy-fb-include-comment');
      const chkVoice = document.getElementById('copy-fb-include-voice');
      const chkScore = document.getElementById('copy-fb-include-score');
      const voicePill = document.getElementById('copy-fb-voice-pill');
      const voiceLabel = document.getElementById('copy-fb-voice-label');
      const scoreLabel = document.getElementById('copy-fb-score-label');
      const classLabel = document.getElementById('copy-fb-class-label');
      const studentsListBox = document.getElementById('copy-fb-students-list');
      const mergeSelect = document.getElementById('copy-fb-merge-mode');

      if (summaryBox) {
        const commentPreviewHtml = snap.resolvedComment
          ? '<p class="copy-fb-note-preview">' + escapeHtml(snap.resolvedComment) + '</p>'
          : '<p style="margin:4px 0 0;font-size:0.8125rem;color:var(--color-muted-foreground);">Không có nhận xét chữ (chỉ sao chép Voice Feedback).</p>';
        const voiceBadge = snap.voiceUrl
          ? '<span class="status-badge status-graded">Kèm file Voice (' + escapeHtml(snap.voiceDur || 'đã thu') + ')</span>'
          : '<span class="status-badge status-submitted">Chỉ nhận xét chữ</span>';
        summaryBox.innerHTML =
          '<div class="copy-fb-source-head">' +
            '<div>' +
              '<strong>Nguồn:</strong> ' + escapeHtml(snap.st.full_name) + ' (' + escapeHtml(snap.st.student_id) + ') • ' +
              escapeHtml(snap.asg.lesson_tag || snap.asg.title) +
            '</div>' +
            voiceBadge +
          '</div>' +
          commentPreviewHtml;
      }

      if (chkComment) {
        chkComment.disabled = !snap.resolvedComment;
        chkComment.checked = Boolean(snap.resolvedComment);
      }
      if (chkVoice) {
        chkVoice.disabled = !snap.voiceUrl;
        chkVoice.checked = Boolean(snap.voiceUrl);
      }
      if (voicePill) voicePill.classList.toggle('is-disabled', !snap.voiceUrl);
      if (voiceLabel) {
        voiceLabel.textContent = snap.voiceUrl
          ? ('Sao chép file thu âm Voice (' + (snap.voiceDur || 'đã thu') + ')')
          : 'Chưa có file Voice Feedback để copy';
      }
      if (chkScore) {
        chkScore.disabled = snap.resolvedScore === '';
        chkScore.checked = false;
      }
      if (scoreLabel) {
        scoreLabel.textContent = snap.resolvedScore !== ''
          ? ('Sao chép luôn điểm số (' + snap.resolvedScore + 'đ)')
          : 'Chưa có điểm số để sao chép';
      }
      if (mergeSelect) mergeSelect.value = 'replace';
      if (classLabel) {
        classLabel.textContent = 'Chọn học sinh lớp ' + (srcClass || 'hiện tại') + ' (' + classmates.length + ' bạn khác):';
      }

      if (studentsListBox) {
        studentsListBox.innerHTML = classmates.map(function (c) {
          const cSub = findSubmission(snap.asg.assignment_id, c.student_id);
          const cStatus = cSub ? String(cSub.status || 'submitted') : 'missing';
          const hasNote = Boolean(cSub && cSub.teacher_comment);
          const hasVoice = Boolean(cSub && isRealTeacherVoiceUrl(cSub.teacher_voice_url));
          const preChecked = cStatus === 'submitted' ? ' checked' : '';
          let statusBadge = '<span class="status-badge status-missing">Chưa nộp BVN</span>';
          if (cStatus === 'resubmit_required') {
            statusBadge = '<span class="status-badge status-resubmit">Cần nộp lại' + (cSub.score ? ' • ' + escapeHtml(cSub.score) + 'đ' : '') + '</span>';
          } else if (cStatus === 'graded') {
            statusBadge = '<span class="status-badge status-graded">Đã chữa' + (cSub.score ? ' • ' + escapeHtml(cSub.score) + 'đ' : '') + '</span>';
          } else if (cStatus === 'submitted') {
            statusBadge = '<span class="status-badge status-submitted">Đã nộp • Chờ chữa</span>';
          }
          const existingPreview = hasNote
            ? '<div class="copy-fb-existing-note" title="' + escapeHtml(cSub.teacher_comment) + '">Đã có nhận xét: ' + escapeHtml(cSub.teacher_comment) + '</div>'
            : (hasVoice ? '<div class="copy-fb-existing-note">Đã có Voice GV riêng</div>' : '');

          return (
            '<label class="copy-fb-student-item">' +
              '<span class="copy-fb-student-main">' +
                '<input type="checkbox" class="copy-fb-student-check" data-copy-stu-id="' + escapeHtml(c.student_id) + '" data-sub-status="' + escapeHtml(cStatus) + '"' + preChecked + ' style="margin-top:3px;">' +
                '<span style="min-width:0;">' +
                  '<strong style="color:var(--ink);">' + escapeHtml(c.full_name) + '</strong> ' +
                  '<span class="tabular-nums" style="font-size:0.8125rem;color:var(--muted);">(' + escapeHtml(c.student_id) + ')</span>' +
                  existingPreview +
                '</span>' +
              '</span>' +
              statusBadge +
            '</label>'
          );
        }).join('');
      }

      if (copyFeedbackModal) copyFeedbackModal.classList.add('is-open');
    }

    if (btnOpenCopyFeedback) {
      btnOpenCopyFeedback.addEventListener('click', openCopyFeedbackModal);
    }
    if (btnCloseCopyFeedbackModal) {
      btnCloseCopyFeedbackModal.addEventListener('click', closeCopyFeedbackModal);
    }
    if (btnCancelCopyFeedback) {
      btnCancelCopyFeedback.addEventListener('click', closeCopyFeedbackModal);
    }
    if (copyFeedbackModal) {
      copyFeedbackModal.addEventListener('click', function (ev) {
        if (ev.target === copyFeedbackModal) closeCopyFeedbackModal();
      });
    }
    if (btnCopyFbSelectPending) {
      btnCopyFbSelectPending.addEventListener('click', function () {
        document.querySelectorAll('.copy-fb-student-check').forEach(function (chk) {
          chk.checked = chk.getAttribute('data-sub-status') === 'submitted';
        });
      });
    }
    if (btnCopyFbSelectAll) {
      btnCopyFbSelectAll.addEventListener('click', function () {
        document.querySelectorAll('.copy-fb-student-check').forEach(function (chk) { chk.checked = true; });
      });
    }
    if (btnCopyFbClearAll) {
      btnCopyFbClearAll.addEventListener('click', function () {
        document.querySelectorAll('.copy-fb-student-check').forEach(function (chk) { chk.checked = false; });
      });
    }

    if (copyFeedbackForm) {
      copyFeedbackForm.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        const snap = activeCopySnap || getActiveGradingSourceSnapshot();
        if (!snap.asg || !snap.st) return;

        const chkComment = document.getElementById('copy-fb-include-comment');
        const chkVoice = document.getElementById('copy-fb-include-voice');
        const chkScore = document.getElementById('copy-fb-include-score');
        const mergeSelect = document.getElementById('copy-fb-merge-mode');

        const copyComment = Boolean(chkComment && chkComment.checked && snap.resolvedComment);
        const copyVoice = Boolean(chkVoice && chkVoice.checked && snap.voiceUrl);
        const copyScore = Boolean(chkScore && chkScore.checked && snap.resolvedScore !== '');
        const mergeMode = mergeSelect && mergeSelect.value === 'append' ? 'append' : 'replace';

        if (!copyComment && !copyVoice && !copyScore) {
          showToast('Hãy chọn ít nhất 1 nội dung (nhận xét, file Voice hoặc điểm) để sao chép.');
          return;
        }

        const checkedIds = [];
        document.querySelectorAll('.copy-fb-student-check').forEach(function (chk) {
          if (chk.checked) {
            const sid = chk.getAttribute('data-copy-stu-id');
            if (sid) checkedIds.push(sid);
          }
        });
        if (checkedIds.length === 0) {
          showToast('Vui lòng tích chọn ít nhất 1 học sinh nhận phản hồi!');
          return;
        }

        const srcSub = snap.sub;
        const sourceHasUnsavedEdits = Boolean(
          snap.hasVoiceUpload ||
          !srcSub ||
          snap.resolvedComment !== (srcSub.teacher_comment || '') ||
          snap.resolvedScore !== (srcSub.score !== undefined && srcSub.score !== null ? String(srcSub.score) : '')
        );

        const confirmBtn = document.getElementById('btn-confirm-copy-feedback');
        let syncRes = null;
        await runWithLoading(
          confirmBtn,
          'Đang copy phản hồi...',
          async function () {
            syncRes = await window.StudySnapStore.syncPostToGas(state, {
              action: 'copyTeacherFeedback',
              assignment_id: snap.asg.assignment_id,
              source_student_id: snap.st.student_id,
              source_submission_id: srcSub ? srcSub.submission_id : '',
              include_source: sourceHasUnsavedEdits,
              target_student_ids: checkedIds,
              teacher_comment: copyComment ? snap.resolvedComment : '',
              score: copyScore ? snap.resolvedScore : snap.resolvedScore,
              copy_comment: copyComment,
              copy_voice: copyVoice,
              copy_score: copyScore,
              merge_mode: mergeMode,
              teacher_voice_url: snap.hasVoiceUpload ? '' : (copyVoice ? snap.existingRealVoiceUrl : ''),
              teacher_voice_duration: copyVoice ? snap.voiceDur : '',
              teacher_voice_base64: (copyVoice && snap.hasVoiceUpload) ? snap.draftVoice.dataUrl : '',
              teacher_voice_mime_type: (copyVoice && snap.hasVoiceUpload) ? snap.draftVoice.mimeType : ''
            });
          },
          {
            title: 'Đang copy file chữa & lời nhận xét...',
            desc: 'Hệ thống đang áp dụng nhận xét' + (copyVoice ? ' và file Voice Feedback' : '') + ' cho ' + checkedIds.length + ' bạn.'
          }
        );

        if (syncRes && syncRes.ok === false) {
          showToast(syncRes.error || 'Chưa sao chép được lên máy chủ — dữ liệu của các học sinh vẫn giữ nguyên!');
          return;
        }

        const nowStr = new Date().toLocaleString('vi-VN');
        const srvSubs = syncRes && syncRes.copiedFeedback && Array.isArray(syncRes.copiedFeedback.submissions)
          ? syncRes.copiedFeedback.submissions
          : null;
        const resolvedSharedVoiceUrl = (syncRes && syncRes.copiedFeedback && syncRes.copiedFeedback.teacher_voice_url !== undefined)
          ? syncRes.copiedFeedback.teacher_voice_url
          : (copyVoice ? snap.voiceUrl : '');

        if (srvSubs) {
          srvSubs.forEach(function (srvSub) {
            const existing = findSubmissionById(snap.asg.assignment_id, srvSub.student_id, srvSub.submission_id);
            if (existing) {
              Object.assign(existing, srvSub);
            } else {
              state.submissions.push(Object.assign({ attempt_number: 1 }, srvSub));
            }
          });
        } else {
          const localApplyIds = checkedIds.slice();
          if (sourceHasUnsavedEdits && localApplyIds.indexOf(snap.st.student_id) === -1) {
            localApplyIds.push(snap.st.student_id);
          }
          localApplyIds.forEach(function (stuId) {
            const isSource = stuId === snap.st.student_id;
            const existing = isSource && srcSub
              ? srcSub
              : findSubmission(snap.asg.assignment_id, stuId);
            if (existing) {
              existing.status = 'graded';
              existing.graded_at = nowStr;
              if (isSource) {
                existing.score = snap.resolvedScore;
                existing.teacher_comment = snap.resolvedComment;
                existing.teacher_voice_url = snap.voiceUrl;
                existing.teacher_voice_duration = snap.voiceDur;
              } else {
                if (copyScore && snap.resolvedScore !== '') existing.score = snap.resolvedScore;
                if (copyComment && snap.resolvedComment !== '') {
                  if (mergeMode === 'append' && existing.teacher_comment) {
                    existing.teacher_comment = existing.teacher_comment.indexOf(snap.resolvedComment) !== -1
                      ? existing.teacher_comment
                      : (existing.teacher_comment + '\n' + snap.resolvedComment);
                  } else {
                    existing.teacher_comment = snap.resolvedComment;
                  }
                }
                if (copyVoice && resolvedSharedVoiceUrl) {
                  existing.teacher_voice_url = resolvedSharedVoiceUrl;
                  existing.teacher_voice_duration = snap.voiceDur;
                }
              }
            } else {
              state.submissions.push({
                submission_id: 'SUB_' + Date.now() + '_' + stuId,
                assignment_id: snap.asg.assignment_id,
                student_id: stuId,
                attempt_number: 1,
                submitted_at: '',
                student_note: '',
                media_type: 'audio',
                media_url: '',
                media_duration: '',
                status: 'graded',
                score: isSource ? snap.resolvedScore : (copyScore ? snap.resolvedScore : ''),
                teacher_comment: isSource ? snap.resolvedComment : (copyComment ? snap.resolvedComment : ''),
                teacher_voice_url: isSource ? snap.voiceUrl : (copyVoice ? resolvedSharedVoiceUrl : ''),
                teacher_voice_duration: isSource ? snap.voiceDur : (copyVoice ? snap.voiceDur : ''),
                graded_at: nowStr
              });
            }
          });
        }

        window.StudySnapStore.saveState(state);
        if (sourceHasUnsavedEdits) {
          if (snap && snap.hasVoiceUpload && snap.draftVoice && snap.draftVoice.historyId && window.StudySnapVoiceHistory) {
            await window.StudySnapVoiceHistory.markStatus(snap.draftVoice.historyId, 'saved');
          }
          ui.teacherDraftVoice = null;
          resetGradingDraftInputs();
        }
        closeCopyFeedbackModal();
        renderAll();
        showToast(
          'Đã copy ' +
          (copyComment && copyVoice ? 'lời nhận xét & file Voice' : (copyVoice ? 'file Voice Feedback' : 'lời nhận xét')) +
          ' sang ' + checkedIds.length + ' bạn lớp ' + (snap.st.class_name || 'cùng lớp') + '!'
        );
      });
    }

    // Giáo viên Giao BVN mới
    const createAsgForm = document.getElementById('create-assignment-form');
    if (createAsgForm) {
      createAsgForm.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        const submitBtn = createAsgForm.querySelector('button[type="submit"]');
        const sessionInput = document.getElementById('new-asg-session');
        const sessionTag = sessionInput ? sessionInput.value.trim() : 'Buổi 1';
        const tag = document.getElementById('new-asg-tag').value.trim();
        const due = document.getElementById('new-asg-due').value.trim();
        const title = document.getElementById('new-asg-title').value.trim();
        const desc = document.getElementById('new-asg-desc').value.trim();
        const asgClass = document.getElementById('new-asg-class') ? document.getElementById('new-asg-class').value : 'all';
        const reqMediaSelect = document.getElementById('new-asg-require-media');
        const reqMediaVal = reqMediaSelect ? String(reqMediaSelect.value || 'audio_or_video').trim() : 'audio_or_video';
        if (!title) return;

        const newId = 'BVN_' + Date.now();
        const newAsg = {
          assignment_id: newId,
          session_tag: sessionTag || 'Buổi 1',
          title: title,
          lesson_tag: tag || ('Bài ' + (state.assignments.length + 1)),
          due_date: due || '20/11/2026',
          description: desc,
          require_media: reqMediaVal || 'audio_or_video',
          class_name: asgClass
        };

        state.assignments.push(newAsg);
        ui.gradingAssignmentId = newId;
        ui.gradingPanelSession = newAsg.session_tag;
        if (ui.gradingSessionFilter !== 'all' && ui.gradingSessionFilter !== newAsg.session_tag) {
          ui.gradingSessionFilter = newAsg.session_tag;
        }
        window.StudySnapStore.saveState(state);

        await runWithLoading(submitBtn, 'Đang giao BVN...', async function () {
          await window.StudySnapStore.syncPostToGas(state, {
            action: 'addAssignment',
            assignment_id: newAsg.assignment_id,
            session_tag: newAsg.session_tag,
            title: newAsg.title,
            lesson_tag: newAsg.lesson_tag,
            due_date: newAsg.due_date,
            description: newAsg.description,
            require_media: newAsg.require_media,
            class_name: newAsg.class_name
          });
        });

        createAsgForm.reset();
        renderAll();
        if (newAsg.class_name === 'unassigned') {
          showToast('Đã lưu BVN nháp "' + newAsg.title + '" (' + newAsg.session_tag + ') — chưa giao cho lớp nào.');
        } else {
          showToast('Đã giao BVN mới "' + newAsg.title + '" (' + newAsg.session_tag + ')!');
        }
      });
    }

    // Quản lý Buổi học & Giao BVN theo Buổi
    const manageSessionPicker = document.getElementById('manage-session-picker');
    const quickEditSessionRow = document.getElementById('quick-edit-session-row');
    const editSessionInput = document.getElementById('edit-session-name-input');
    const btnToggleEditSession = document.getElementById('btn-toggle-edit-session');
    const btnCancelEditSession = document.getElementById('btn-cancel-edit-session');
    const btnEditSessionConfirm = document.getElementById('btn-edit-session-confirm');

    function getAllKnownBvnSessions() {
      const list = [];
      const addUnique = function (name) {
        const clean = String(name || '').trim();
        if (clean && list.indexOf(clean) === -1) list.push(clean);
      };
      (state.assignments || []).filter(isNonVocabAssignment).forEach(function (a) {
        addUnique(a.session_tag || 'Buổi 1');
      });
      (ui.customSessions || []).forEach(addUnique);
      return list;
    }

    if (manageSessionPicker) {
      manageSessionPicker.addEventListener('change', function () {
        ui.manageSelectedSession = manageSessionPicker.value;
        if (quickEditSessionRow) quickEditSessionRow.style.display = 'none';
        renderSessionManager();
      });
    }

    const btnToggleAddSession = document.getElementById('btn-toggle-add-session');
    const quickAddSessionRow = document.getElementById('quick-add-session-row');
    const customSessionInput = document.getElementById('new-custom-session-name');
    if (btnToggleAddSession && quickAddSessionRow) {
      btnToggleAddSession.addEventListener('click', function () {
        const willOpen = quickAddSessionRow.style.display === 'none' || !quickAddSessionRow.style.display;
        quickAddSessionRow.style.display = willOpen ? 'block' : 'none';
        if (willOpen && quickEditSessionRow) quickEditSessionRow.style.display = 'none';
        if (willOpen && customSessionInput && typeof customSessionInput.focus === 'function') {
          customSessionInput.focus();
        }
      });
    }

    const btnCancelAddSession = document.getElementById('btn-cancel-add-session');
    if (btnCancelAddSession && quickAddSessionRow) {
      btnCancelAddSession.addEventListener('click', function () {
        quickAddSessionRow.style.display = 'none';
      });
    }

    function submitCreateCustomSession() {
      const val = customSessionInput ? customSessionInput.value.trim().replace(/\s+/g, ' ') : '';
      if (!val) {
        showToast('Vui lòng nhập tên buổi học mới (ví dụ: Buổi 2).');
        if (customSessionInput && typeof customSessionInput.focus === 'function') customSessionInput.focus();
        return;
      }

      const existingMatch = getAllKnownBvnSessions().find(function (s) {
        return s.toLowerCase() === val.toLowerCase();
      });

      if (existingMatch) {
        ui.manageSelectedSession = existingMatch;
        if (quickAddSessionRow) quickAddSessionRow.style.display = 'none';
        if (customSessionInput) customSessionInput.value = '';
        renderSessionManager();
        showToast('Buổi học "' + existingMatch + '" đã tồn tại — đã chuyển sang buổi này!');
        return;
      }

      if (!Array.isArray(ui.customSessions)) ui.customSessions = [];
      ui.customSessions.push(val);
      saveCustomSessions(ui.customSessions);
      ui.manageSelectedSession = val;
      if (quickAddSessionRow) quickAddSessionRow.style.display = 'none';
      if (customSessionInput) customSessionInput.value = '';
      renderSessionManager();
      showToast('Đã tạo và chuyển sang buổi học mới "' + val + '". Hãy nhập BVN mới để bắt đầu!');
      const newAsgTagInput = document.getElementById('new-asg-tag');
      if (newAsgTagInput && typeof newAsgTagInput.focus === 'function') newAsgTagInput.focus();
    }

    const btnCreateSessionConfirm = document.getElementById('btn-create-session-confirm');
    if (btnCreateSessionConfirm) {
      btnCreateSessionConfirm.addEventListener('click', submitCreateCustomSession);
    }
    if (customSessionInput) {
      customSessionInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          submitCreateCustomSession();
        }
      });
    }

    if (btnToggleEditSession && quickEditSessionRow) {
      btnToggleEditSession.addEventListener('click', function () {
        const willOpen = quickEditSessionRow.style.display === 'none' || !quickEditSessionRow.style.display;
        quickEditSessionRow.style.display = willOpen ? 'block' : 'none';
        if (willOpen) {
          if (quickAddSessionRow) quickAddSessionRow.style.display = 'none';
          if (editSessionInput) {
            editSessionInput.value = ui.manageSelectedSession || 'Buổi 1';
            if (typeof editSessionInput.focus === 'function') editSessionInput.focus();
            if (typeof editSessionInput.select === 'function') editSessionInput.select();
          }
        }
      });
    }

    if (btnCancelEditSession && quickEditSessionRow) {
      btnCancelEditSession.addEventListener('click', function () {
        quickEditSessionRow.style.display = 'none';
      });
    }

    let isRenamingSession = false;
    async function submitRenameSession() {
      if (isRenamingSession) return;
      const oldName = String(ui.manageSelectedSession || '').trim();
      const newName = editSessionInput ? editSessionInput.value.trim().replace(/\s+/g, ' ') : '';
      if (!newName) {
        showToast('Vui lòng nhập tên mới cho buổi học.');
        if (editSessionInput && typeof editSessionInput.focus === 'function') editSessionInput.focus();
        return;
      }
      if (!oldName || newName === oldName) {
        if (quickEditSessionRow) quickEditSessionRow.style.display = 'none';
        return;
      }

      const duplicateOther = getAllKnownBvnSessions().find(function (s) {
        return s !== oldName && s.toLowerCase() === newName.toLowerCase();
      });
      if (duplicateOther) {
        showToast('Tên buổi học "' + duplicateOther + '" đã tồn tại. Vui lòng chọn tên khác!');
        if (editSessionInput && typeof editSessionInput.focus === 'function') editSessionInput.focus();
        return;
      }

      const affectedAsgs = (state.assignments || []).filter(function (a) {
        return isNonVocabAssignment(a) && ((a.session_tag || 'Buổi 1').trim() === oldName);
      });

      if (affectedAsgs.length > 0) {
        isRenamingSession = true;
        let syncRes = null;
        try {
          await runWithLoading(btnEditSessionConfirm, 'Đang đổi tên buổi học...', async function () {
            syncRes = await window.StudySnapStore.syncPostToGas(state, {
              action: 'renameAssignmentSession',
              old_session_tag: oldName,
              new_session_tag: newName
            });
          });
        } finally {
          isRenamingSession = false;
        }
        if (syncRes && syncRes.ok === false) {
          showToast(syncRes.error || 'Chưa đổi được tên buổi học trên máy chủ — vui lòng thử lại!');
          return;
        }
      }

      const updatedCustom = [];
      (Array.isArray(ui.customSessions) ? ui.customSessions : []).forEach(function (s) {
        const mapped = s === oldName ? newName : s;
        if (mapped && updatedCustom.indexOf(mapped) === -1) updatedCustom.push(mapped);
      });
      if (affectedAsgs.length === 0 && updatedCustom.indexOf(newName) === -1) {
        updatedCustom.push(newName);
      }
      ui.customSessions = updatedCustom;
      saveCustomSessions(ui.customSessions);
      ui.manageSelectedSession = newName;
      if (ui.gradingSessionFilter === oldName) {
        ui.gradingSessionFilter = newName;
      }
      if (ui.gradingPanelSession === oldName) {
        ui.gradingPanelSession = newName;
      }
      if (ui.matrixSessionFilter === oldName) {
        ui.matrixSessionFilter = newName;
      }
      affectedAsgs.forEach(function (a) {
        a.session_tag = newName;
      });
      window.StudySnapStore.saveState(state);

      if (quickEditSessionRow) quickEditSessionRow.style.display = 'none';
      renderAll();
      showToast('Đã đổi tên buổi "' + oldName + '" thành "' + newName + '"!');
    }

    if (btnEditSessionConfirm) {
      btnEditSessionConfirm.addEventListener('click', submitRenameSession);
    }
    if (editSessionInput) {
      editSessionInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          return submitRenameSession();
        }
      });
    }

    const btnCheckAll = document.getElementById('btn-check-all-subtasks');
    if (btnCheckAll) {
      btnCheckAll.addEventListener('click', function () {
        document.querySelectorAll('.asg-subtask-check').forEach(function (chk) { chk.checked = true; });
      });
    }

    const btnUncheckAll = document.getElementById('btn-uncheck-all-subtasks');
    if (btnUncheckAll) {
      btnUncheckAll.addEventListener('click', function () {
        document.querySelectorAll('.asg-subtask-check').forEach(function (chk) { chk.checked = false; });
      });
    }

    const btnAssignSelected = document.getElementById('btn-assign-selected-action');
    if (btnAssignSelected) {
      btnAssignSelected.addEventListener('click', async function () {
        const checkedBoxes = Array.from(document.querySelectorAll('.asg-subtask-check:checked'));
        if (checkedBoxes.length === 0) {
          alert('Vui lòng tích chọn ít nhất 1 BVN để giao cho lớp!');
          return;
        }
        const selectedIds = checkedBoxes.map(function (c) { return c.getAttribute('data-asg-id'); });
        const targetClassSelect = document.getElementById('assign-selected-target-class');
        const targetClass = targetClassSelect ? targetClassSelect.value : 'all';
        const classNameLabel = targetClass === 'all' ? 'Tất cả các lớp' : targetClass;

        const res = await runWithLoading(btnAssignSelected, 'Đang giao BVN...', async function () {
          return await window.StudySnapStore.assignExercisesToClass(state, selectedIds, targetClass);
        });
        if (!res || !res.ok) {
          alert((res && res.error) || 'Không thể giao BVN lúc này. Vui lòng thử lại.');
          return;
        }
        showToast('Đã giao thành công ' + selectedIds.length + ' BVN cho ' + classNameLabel + '!');
        renderAll();
      });
    }

    const btnUnassignSelected = document.getElementById('btn-unassign-selected-action');
    if (btnUnassignSelected) {
      btnUnassignSelected.addEventListener('click', async function () {
        const checkedBoxes = Array.from(document.querySelectorAll('.asg-subtask-check:checked'));
        if (checkedBoxes.length === 0) {
          alert('Vui lòng tích chọn ít nhất 1 BVN để hủy giao!');
          return;
        }
        const selectedIds = checkedBoxes.map(function (c) { return c.getAttribute('data-asg-id'); });
        const activeIds = selectedIds.filter(function (id) {
          const asg = (state.assignments || []).find(function (a) { return a.assignment_id === id; });
          const cls = asg ? String(asg.class_name || '').trim().toLowerCase() : '';
          return Boolean(cls && cls !== 'unassigned');
        });
        if (activeIds.length === 0) {
          showToast('Các BVN đang chọn hiện đều ở trạng thái chưa giao!');
          return;
        }
        if (!confirm('Hủy giao ' + activeIds.length + ' BVN đang chọn khỏi các lớp?\n(Nội dung BVN và bài nộp cũ vẫn được giữ lại.)')) {
          return;
        }

        const res = await runWithLoading(btnUnassignSelected, 'Đang hủy giao...', async function () {
          return await window.StudySnapStore.unassignExercises(state, activeIds);
        });
        if (!res || !res.ok) {
          alert((res && res.error) || 'Không thể hủy giao BVN lúc này. Vui lòng thử lại.');
          return;
        }
        showToast('Đã hủy giao ' + activeIds.length + ' BVN khỏi lớp!');
        renderAll();
      });
    }

        // Giáo viên Tạo Lớp học mới
    const createClassForm = document.getElementById('create-class-form');
    if (createClassForm) {
      createClassForm.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        const nameInput = document.getElementById('new-class-name');
        const className = (nameInput ? nameInput.value : '').trim();
        if (!className) return;
        if (!isValidRealClassName(className)) {
          showToast('Tên lớp không hợp lệ hoặc trùng từ khóa hệ thống (all, unassigned, Chưa xếp lớp).');
          return;
        }

        if (!Array.isArray(state.classes)) state.classes = [];

        const exists = state.classes.some(function (c) {
          return c.class_name.trim().toLowerCase() === className.toLowerCase();
        });
        if (exists) {
          showToast('Lớp học "' + className + '" đã có trong danh sách!');
          return;
        }

        const submitBtn = createClassForm.querySelector('button[type="submit"]');
        const newClass = {
          class_id: 'CLS_' + Date.now(),
          class_name: className,
          created_at: new Date().toLocaleDateString('vi-VN')
        };
        state.classes.push(newClass);
        window.StudySnapStore.saveState(state);

        await runWithLoading(submitBtn, 'Đang tạo lớp...', async function () {
          await window.StudySnapStore.syncPostToGas(state, {
            action: 'createClass',
            class_id: newClass.class_id,
            class_name: newClass.class_name
          });
        });

        if (nameInput) nameInput.value = '';
        ui.studentAccountsClassFilter = className;
        renderAll();
        showToast('Đã tạo lớp học mới: ' + className + '! Bạn có thể chọn lớp này ở dropdown bên dưới.');
      });
    }

    // Bộ lọc danh sách học sinh theo lớp
    const studentAccountsFilter = document.getElementById('student-accounts-class-filter');
    if (studentAccountsFilter) {
      studentAccountsFilter.addEventListener('change', function () {
        ui.studentAccountsClassFilter = studentAccountsFilter.value;
        renderStudentAccountsTab();
      });
    }

    // Nút đổi mã tên đăng nhập ngẫu nhiên / tiếp theo
    const btnRegenUsername = document.getElementById('btn-regen-username');
    if (btnRegenUsername) {
      btnRegenUsername.addEventListener('click', function () {
        const usernameInput = document.getElementById('new-student-username');
        if (usernameInput) {
          usernameInput.value = generateNextUsername();
          showToast('Đã sinh Tên đăng nhập mới: ' + usernameInput.value);
        }
      });
    }

    // Nút sinh mật khẩu ngẫu nhiên
    const btnRegenPassword = document.getElementById('btn-regen-password');
    if (btnRegenPassword) {
      btnRegenPassword.addEventListener('click', function () {
        const passwordInput = document.getElementById('new-student-password');
        if (passwordInput) {
          passwordInput.value = generateRandomPassword();
          showToast('Đã sinh Mật khẩu ngẫu nhiên: ' + passwordInput.value);
        }
      });
    }

    // Giáo viên Tạo tài khoản mới cho Học sinh
    const createStudentForm = document.getElementById('create-student-account-form');
    if (createStudentForm) {
      createStudentForm.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        const nameInput = document.getElementById('new-student-name');
        const fullName = (nameInput ? nameInput.value : '').trim();
        const classSelect = document.getElementById('new-student-class');
        const className = (classSelect ? classSelect.value : '').trim() || 'Lớp Tiếng Trung HSK 2';
        let username = (document.getElementById('new-student-username').value || '').trim().toLowerCase();
        let password = (document.getElementById('new-student-password').value || '').trim();

        if (!fullName) return;

        const submitBtn = createStudentForm.querySelector('button[type="submit"]');
        if (!username) {
          username = generateNextUsername();
        }
        if (!password) {
          password = generateRandomPassword();
        }

        // Tự động kiểm tra trùng username, nếu trùng thì sinh mã kế tiếp
        if (state.students.some(function (s) {
          return String(s.username || s.student_id || '').toLowerCase() === username;
        })) {
          username = generateNextUsername();
        }

        const nextId = generateNextStudentId();
        const initials = window.StudySnapStore.getInitials(fullName);
        const newStudent = {
          student_id: nextId,
          full_name: fullName,
          class_name: className,
          avatar_initials: initials,
          username: username,
          has_viewable_password: true,
          created_at: new Date().toLocaleDateString('vi-VN')
        };

        state.students.push(newStudent);
        sessionIssuedPasswords.set(nextId, password);
        visibleStudentPasswordIds.add(nextId);
        window.StudySnapStore.saveState(state);

        let createRes = null;
        await runWithLoading(submitBtn, 'Đang tạo tài khoản...', async function () {
          createRes = await window.StudySnapStore.syncPostToGas(state, {
            action: 'createStudentAccount',
            student_id: newStudent.student_id,
            full_name: newStudent.full_name,
            class_name: newStudent.class_name,
            avatar_initials: newStudent.avatar_initials,
            username: newStudent.username,
            password: password
          });
        });

        if (createRes && createRes.student) {
          const finalId = createRes.student.student_id || newStudent.student_id;
          newStudent.student_id = finalId;
          if (createRes.student.has_viewable_password !== undefined) {
            newStudent.has_viewable_password = Boolean(createRes.student.has_viewable_password);
          }
          if (createRes.student.password) {
            sessionIssuedPasswords.set(finalId, String(createRes.student.password));
            visibleStudentPasswordIds.add(finalId);
          }
        }

        // Reset form: chỉ cần xóa tên học sinh, tự động sinh username kế tiếp và sinh mật khẩu ngẫu nhiên mới
        if (nameInput) {
          nameInput.value = '';
          nameInput.focus();
        }
        const usernameInput = document.getElementById('new-student-username');
        if (usernameInput) {
          usernameInput.value = generateNextUsername();
        }
        const passwordInput = document.getElementById('new-student-password');
        if (passwordInput) {
          passwordInput.value = generateRandomPassword();
        }

        renderAll();
        showToast('Đã thêm học sinh ' + fullName + ' vào ' + className + ' (TK: ' + username + ' / MK: ' + password + ')!');
      });
    }

        // Điều khiển khung thêm từ thủ công
    const btnToggleManualVocab = document.getElementById('btn-toggle-manual-add-vocab');
    const manualVocabBox = document.getElementById('teacher-manual-vocab-box');
    const btnCloseManualVocab = document.getElementById('btn-close-manual-add-vocab');
    const btnCancelManualVocab = document.getElementById('btn-cancel-manual-vocab');

    function toggleManualVocabBox(show) {
      if (!manualVocabBox) return;
      const willShow = (typeof show === 'boolean') ? show : (manualVocabBox.style.display === 'none' || !manualVocabBox.style.display);
      manualVocabBox.style.display = willShow ? 'block' : 'none';
      if (willShow) {
        const sel = document.getElementById('new-vocab-lesson');
        const wrap = document.getElementById('new-vocab-custom-lesson-wrap');
        if (sel && wrap) {
          wrap.style.display = sel.value === '__new__' ? 'block' : 'none';
        }
      }
    }

    if (btnToggleManualVocab) {
      btnToggleManualVocab.addEventListener('click', function () {
        toggleManualVocabBox();
      });
    }
    if (btnCloseManualVocab) {
      btnCloseManualVocab.addEventListener('click', function () {
        toggleManualVocabBox(false);
      });
    }
    if (btnCancelManualVocab) {
      btnCancelManualVocab.addEventListener('click', function () {
        toggleManualVocabBox(false);
      });
    }

    const newVocabLessonSelectEl = document.getElementById('new-vocab-lesson');
    const newVocabCustomWrap = document.getElementById('new-vocab-custom-lesson-wrap');
    const newVocabCustomTitleInp = document.getElementById('new-vocab-custom-lesson-title');
    if (newVocabLessonSelectEl && newVocabCustomWrap) {
      newVocabLessonSelectEl.addEventListener('change', function () {
        const isCustom = newVocabLessonSelectEl.value === '__new__';
        newVocabCustomWrap.style.display = isCustom ? 'block' : 'none';
        if (isCustom && newVocabCustomTitleInp) newVocabCustomTitleInp.focus();
      });
    }

    // Thêm từ vựng mới
    const addVocabForm = document.getElementById('add-vocab-form');
    if (addVocabForm) {
      addVocabForm.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        let lessonSelectVal = document.getElementById('new-vocab-lesson').value;
        const wordVal = document.getElementById('new-vocab-word').value.trim();
        const ipaVal = document.getElementById('new-vocab-ipa').value.trim() || 'pinyin';
        const posVal = document.getElementById('new-vocab-pos').value.trim() || 'Danh từ';
        const meaningVal = document.getElementById('new-vocab-meaning').value.trim();
        const exampleEnVal = document.getElementById('new-vocab-example-en').value.trim();

        if (!wordVal || !meaningVal) return;

        let lessonTitle = '';
        if (lessonSelectVal === '__new__') {
          const customTitle = newVocabCustomTitleInp ? newVocabCustomTitleInp.value.trim() : '';
          if (!customTitle) {
            showToast('Vui lòng nhập tên bài học mới!');
            if (newVocabCustomTitleInp) newVocabCustomTitleInp.focus();
            return;
          }
          const created = resolveOrCreateCustomLesson(customTitle);
          lessonSelectVal = created.lesson_id;
          lessonTitle = created.title;
        } else {
          const lessonObj = getLessons().find(function (l) { return l.lesson_id === lessonSelectVal; });
          lessonTitle = lessonObj ? lessonObj.title : (lessonSelectVal || 'Bài mới');
        }

        const submitBtn = addVocabForm.querySelector('button[type="submit"]');
        const newVocab = {
          vocab_id: 'V_' + Date.now(),
          lesson_id: lessonSelectVal,
          lesson_title: lessonTitle,
          word: wordVal,
          ipa: ipaVal,
          part_of_speech: posVal,
          meaning_vi: meaningVal,
          example_en: exampleEnVal || ('我每天练习"' + wordVal + '"。'),
          example_vi: meaningVal
        };

        if (!Array.isArray(state.vocabulary)) state.vocabulary = [];
        state.vocabulary.push(newVocab);
        window.StudySnapStore.saveState(state);

        await runWithLoading(submitBtn, 'Đang lưu từ vựng...', async function () {
          await window.StudySnapStore.syncPostToGas(state, {
            action: 'addVocabulary',
            vocab_id: newVocab.vocab_id,
            lesson_id: newVocab.lesson_id,
            lesson_title: newVocab.lesson_title,
            word: newVocab.word,
            ipa: newVocab.ipa,
            part_of_speech: newVocab.part_of_speech,
            meaning_vi: newVocab.meaning_vi,
            example_en: newVocab.example_en,
            example_vi: newVocab.example_vi
          });
        });

        addVocabForm.reset();
        if (newVocabCustomWrap) newVocabCustomWrap.style.display = 'none';
        if (manualVocabBox) manualVocabBox.style.display = 'none';
        ui.selectedLesson = newVocab.lesson_id;
        renderAll();
        if (window.StudySnapVocabSuite && typeof window.StudySnapVocabSuite.selectSource === 'function') {
          window.StudySnapVocabSuite.selectSource(newVocab.lesson_id, { subTab: 'list' });
        }
        showToast('Đã thêm từ vựng "' + wordVal + '" vào ' + newVocab.lesson_title + '!');
      });
    }

    // Giao bài ôn từ vựng cho lớp & Theo dõi tiến độ ôn từ
    const btnOpenAssignVocabModal = document.getElementById('btn-open-assign-vocab-modal');
    const modalAssignVocab = document.getElementById('modal-assign-vocab');
    const btnCloseAssignVocab = document.getElementById('btn-close-assign-vocab-modal');
    const btnCancelAssignVocab = document.getElementById('btn-cancel-assign-vocab-modal');
    const assignVocabLessonSel = document.getElementById('assign-vocab-lesson');
    const assignVocabTitleInp = document.getElementById('assign-vocab-title');
    const formAssignVocab = document.getElementById('form-assign-vocab-to-class');
    const vocabDeliveryBar = document.getElementById('teacher-vocab-delivery-bar');
    const btnToggleVocabProgress = document.getElementById('btn-toggle-vocab-progress');
    const vocabAssignFilter = document.getElementById('teacher-vocab-assign-filter');
    const vocabStatusFilter = document.getElementById('teacher-vocab-status-filter');
    const btnRevokeSelectedVocab = document.getElementById('btn-revoke-selected-vocab-task');

    function closeAssignVocabModal() {
      if (modalAssignVocab) modalAssignVocab.classList.remove('is-open', 'is-visible');
    }

    if (btnOpenAssignVocabModal) {
      btnOpenAssignVocabModal.addEventListener('click', function () {
        const snap = window.StudySnapVocabSuite && window.StudySnapVocabSuite.getState
          ? window.StudySnapVocabSuite.getState()
          : { sourceKey: getDefaultVocabLessonKey() };
        openAssignVocabModal(snap.sourceKey);
      });
    }
    if (btnCloseAssignVocab) btnCloseAssignVocab.addEventListener('click', closeAssignVocabModal);
    if (btnCancelAssignVocab) btnCancelAssignVocab.addEventListener('click', closeAssignVocabModal);

    if (assignVocabLessonSel) {
      assignVocabLessonSel.addEventListener('change', function () {
        const chosen = getVocabSourceOptions().find(function (o) { return o.key === assignVocabLessonSel.value; });
        if (assignVocabTitleInp && chosen) {
          assignVocabTitleInp.value = 'Ôn từ vựng — ' + chosen.title;
        }
        renderAssignVocabActiveDeliveries(assignVocabLessonSel.value);
      });
    }

    if (formAssignVocab) {
      formAssignVocab.addEventListener('submit', async function (ev) {
        ev.preventDefault();
        const lessonKey = assignVocabLessonSel ? assignVocabLessonSel.value : getDefaultVocabLessonKey();
        const chosenOpt = getVocabSourceOptions().find(function (o) { return o.key === lessonKey; });
        const titleVal = (assignVocabTitleInp && assignVocabTitleInp.value.trim()) || ('Ôn từ vựng — ' + (chosenOpt ? chosenOpt.title : lessonKey));
        const classVal = document.getElementById('assign-vocab-class').value || 'all';
        const dueVal = document.getElementById('assign-vocab-due').value.trim() || '20/11/2026';
        const noteVal = document.getElementById('assign-vocab-note').value.trim();
        const submitBtn = formAssignVocab.querySelector('button[type="submit"]');

        const existingAsg = (state.assignments || []).find(function (a) {
          return (
            isVocabAssignment(a) &&
            String(a.lesson_id || '') === lessonKey &&
            String(a.class_name || '') === classVal
          );
        });

        if (existingAsg) {
          existingAsg.title = titleVal;
          existingAsg.due_date = dueVal;
          existingAsg.description = noteVal;
          window.StudySnapStore.saveState(state);
          await runWithLoading(submitBtn, 'Đang cập nhật giao bài...', async function () {
            await window.StudySnapStore.syncPostToGas(state, {
              action: 'addAssignment',
              assignment_id: existingAsg.assignment_id,
              title: existingAsg.title,
              lesson_tag: existingAsg.lesson_tag,
              due_date: existingAsg.due_date,
              description: existingAsg.description,
              require_media: 'vocab',
              session_tag: 'Ôn từ vựng',
              class_name: existingAsg.class_name,
              lesson_id: lessonKey
            });
          });
        } else {
          const newAsg = {
            assignment_id: 'ASG_VOCAB_' + Date.now(),
            title: titleVal,
            lesson_tag: (chosenOpt && chosenOpt.shortTag) || extractShortLessonTag(lessonKey, titleVal),
            due_date: dueVal,
            description: noteVal,
            require_media: 'vocab',
            session_tag: 'Ôn từ vựng',
            class_name: classVal,
            exercise_id: '',
            lesson_id: lessonKey
          };
          if (!Array.isArray(state.assignments)) state.assignments = [];
          state.assignments.push(newAsg);
          ui.selectedVocabAsgFilter = newAsg.assignment_id;
          window.StudySnapStore.saveState(state);
          await runWithLoading(submitBtn, 'Đang giao bài ôn từ...', async function () {
            await window.StudySnapStore.syncPostToGas(state, {
              action: 'addAssignment',
              assignment_id: newAsg.assignment_id,
              title: newAsg.title,
              lesson_tag: newAsg.lesson_tag,
              due_date: newAsg.due_date,
              description: newAsg.description,
              require_media: 'vocab',
              session_tag: 'Ôn từ vựng',
              class_name: newAsg.class_name,
              lesson_id: lessonKey
            });
          });
        }

        ui.vocabProgressExpanded = true;
        closeAssignVocabModal();
        renderAll();
        showToast('Đã giao bài ôn từ "' + titleVal + '" cho ' + (classVal === 'all' ? 'Tất cả các lớp' : classVal) + '!');
      });
    }

    if (vocabDeliveryBar) {
      vocabDeliveryBar.addEventListener('click', function (ev) {
        const unassignBtn = ev.target.closest('[data-unassign-vocab-delivery]');
        if (unassignBtn) {
          revokeVocabDelivery(unassignBtn.getAttribute('data-unassign-vocab-delivery'), unassignBtn);
          return;
        }
        const assignBtn = ev.target.closest('[data-vocab-assign-key]');
        if (assignBtn) {
          openAssignVocabModal(assignBtn.getAttribute('data-vocab-assign-key'));
        }
      });
    }

    if (btnToggleVocabProgress) {
      btnToggleVocabProgress.addEventListener('click', function () {
        ui.vocabProgressExpanded = !ui.vocabProgressExpanded;
        renderTeacherVocabProgress();
      });
    }
    if (vocabAssignFilter) {
      vocabAssignFilter.addEventListener('change', function () {
        ui.selectedVocabAsgFilter = vocabAssignFilter.value;
        renderTeacherVocabProgress();
      });
    }
    if (vocabStatusFilter) {
      vocabStatusFilter.addEventListener('change', function () {
        renderTeacherVocabProgress();
      });
    }
    if (btnRevokeSelectedVocab) {
      btnRevokeSelectedVocab.addEventListener('click', function () {
        if (ui.selectedVocabAsgFilter && ui.selectedVocabAsgFilter !== '__ALL_PRACTICE__') {
          revokeVocabDelivery(ui.selectedVocabAsgFilter, btnRevokeSelectedVocab);
        }
      });
    }

    // =========================================================================
    // HELPER CHUNG ĐỌC FILE EXCEL (.xlsx, .xls, .csv, .tsv) & TÁCH DÒNG
    // =========================================================================
    function splitDelimitedLine(line, delimiter) {
      if (delimiter === '\t') {
        return String(line || '').split('\t').map(function (c) {
          return c.trim();
        });
      }
      const result = [];
      let current = '';
      let inQuotes = false;
      const src = String(line || '');
      for (let i = 0; i < src.length; i++) {
        const ch = src[i];
        if (ch === '"') {
          if (inQuotes && src[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === delimiter && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += ch;
        }
      }
      result.push(current.trim());
      return result.map(function (c) {
        return c.replace(/^["']|["']$/g, '').trim();
      });
    }

    function detectTextDelimiter(rawText) {
      const sampleLines = String(rawText || '').split(/\r?\n/).slice(0, 8);
      let tabCount = 0;
      let semiCount = 0;
      let commaCount = 0;
      sampleLines.forEach(function (l) {
        tabCount += (l.match(/\t/g) || []).length;
        semiCount += (l.match(/;/g) || []).length;
        commaCount += (l.match(/,/g) || []).length;
      });
      if (tabCount > 0) return '\t';
      if (semiCount > commaCount) return ';';
      if (commaCount > 0) return ',';
      return '\t';
    }

    function parseRawTextToMatrix(rawText) {
      const clean = String(rawText || '').replace(/^\uFEFF/, '');
      if (!clean.trim()) return [];
      const delimiter = detectTextDelimiter(clean);
      return clean
        .split(/\r?\n/)
        .filter(function (l) { return l.trim().length > 0; })
        .map(function (line) {
          return splitDelimitedLine(line, delimiter);
        });
    }

    function readSpreadsheetFileAsMatrix(file, onSuccess, onError) {
      if (!file) return;
      const isBinaryExcel = /\.(xlsx|xls)$/i.test(file.name || '');
      if (isBinaryExcel) {
        if (typeof window.XLSX === 'undefined' || !window.XLSX || typeof window.XLSX.read !== 'function') {
          const msg = 'Không tải được thư viện đọc file .xlsx trực tuyến. Cô hãy lưu file sang .csv hoặc copy bảng từ Excel rồi dán trực tiếp nhé.';
          if (typeof onError === 'function') onError(msg);
          else showToast(msg);
          return;
        }
        const reader = new FileReader();
        reader.onload = function (evt) {
          try {
            const data = new Uint8Array(evt.target.result);
            const workbook = window.XLSX.read(data, { type: 'array' });
            const firstSheetName = workbook.SheetNames && workbook.SheetNames[0];
            if (!firstSheetName) {
              if (typeof onError === 'function') onError('File Excel không có trang tính (sheet) nào.');
              return;
            }
            const sheet = workbook.Sheets[firstSheetName];
            const matrix = window.XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
            onSuccess(
              (matrix || []).map(function (row) {
                return (row || []).map(function (cell) {
                  return cell === null || cell === undefined ? '' : String(cell).trim();
                });
              })
            );
          } catch (err) {
            const msg = 'Không đọc được file Excel: ' + (err && err.message ? err.message : 'Định dạng không hợp lệ');
            if (typeof onError === 'function') onError(msg);
            else showToast(msg);
          }
        };
        reader.readAsArrayBuffer(file);
        return;
      }

      const textReader = new FileReader();
      textReader.onload = function (evt) {
        onSuccess(parseRawTextToMatrix(evt.target.result));
      };
      textReader.readAsText(file, 'utf-8');
    }

    // =========================================================================
    // DÙNG CHUNG XUẤT FILE EXCEL MẪU & HIỂN THỊ BẢNG TEMPLATE (TỪ VỰNG + ĐỀ)
    // =========================================================================
    function buildTemplateSheetHeaderHtml(headers) {
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
      return (
        '<tr>' +
          '<th class="col-idx-head">#</th>' +
          (headers || []).map(function (h, i) {
            const colLetter = letters[i] || String(i + 1);
            return '<th><span class="template-col-letter">' + colLetter + '</span>' + escapeHtml(h) + '</th>';
          }).join('') +
        '</tr>'
      );
    }

    function exportExcelTemplateWorkbook(options) {
      const allRows = [options.headers].concat(options.rows);
      if (typeof window.XLSX !== 'undefined' && window.XLSX && window.XLSX.utils) {
        const wb = window.XLSX.utils.book_new();
        const ws1 = window.XLSX.utils.aoa_to_sheet(allRows);
        if (options.colWidths) ws1['!cols'] = options.colWidths;
        window.XLSX.utils.book_append_sheet(wb, ws1, options.sheetName || 'Template');

        if (options.guideRows && options.guideRows.length) {
          const ws2 = window.XLSX.utils.aoa_to_sheet(options.guideRows);
          if (options.guideColWidths) ws2['!cols'] = options.guideColWidths;
          window.XLSX.utils.book_append_sheet(wb, ws2, options.guideSheetName || 'Huong_Dan_Cot');
        }

        window.XLSX.writeFile(wb, options.xlsxFilename);
        if (options.xlsxToast) showToast(options.xlsxToast);
        return;
      }

      // Fallback UTF-8 BOM CSV nếu đang ngoại tuyến
      const csvLines = allRows.map(function (row) {
        return row.map(function (cell) {
          const v = String(cell || '').replace(/"/g, '""');
          return /[",\n\r]/.test(v) ? '"' + v + '"' : v;
        }).join(',');
      }).join('\r\n');
      const blob = new Blob(['\uFEFF' + csvLines], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = options.csvFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      if (options.csvToast) showToast(options.csvToast);
    }

    // =========================================================================
    // XỬ LÝ NHẬP TỪ VỰNG TỪ EXCEL / CSV / COPY-PASTE BẢNG & XEM TEMPLATE
    // =========================================================================
    const modalVocabExcel = document.getElementById('modal-import-vocab-excel');
    const btnOpenVocabModal = document.getElementById('btn-open-import-vocab-modal');
    const btnExportVocabExcel = document.getElementById('btn-export-vocab-excel');
    const btnCloseVocabModal = document.getElementById('btn-close-vocab-modal');
    const btnCancelVocabImport = document.getElementById('btn-cancel-vocab-import');
    const importVocabLessonSelect = document.getElementById('import-vocab-lesson-select');
    const importVocabFileInput = document.getElementById('import-vocab-file-input');
    const excelPasteText = document.getElementById('excel-paste-text');
    const excelDropZone = document.getElementById('excel-drop-zone');
    const btnPasteSample = document.getElementById('btn-paste-sample-vocab');
    const btnDownloadVocabTpl = document.getElementById('btn-download-vocab-template');
    const btnJumpVocabTemplateView = document.getElementById('btn-jump-to-vocab-template-view');
    const btnUseVocabTemplateInImport = document.getElementById('btn-use-vocab-template-in-import');
    const vocabTplSheetThead = document.getElementById('vocab-template-sheet-thead');
    const vocabTplSheetTbody = document.getElementById('vocab-template-sheet-tbody');
    const excelPreviewContainer = document.getElementById('excel-preview-container');
    const excelPreviewCount = document.getElementById('excel-preview-count');
    const excelPreviewTbody = document.getElementById('excel-preview-tbody');
    const btnConfirmVocabImport = document.getElementById('btn-confirm-vocab-import');

    const VOCAB_TEMPLATE_HEADERS = [
      'Chữ Hán',
      'Pinyin',
      'Từ loại',
      'Nghĩa tiếng Việt',
      'Câu ví dụ'
    ];

    const VOCAB_TEMPLATE_ROWS = [
      ['你好', 'nǐ hǎo', 'Chào hỏi', 'Xin chào', '你好！很高兴认识你。(Nǐ hǎo! Hěn gāoxìng rènshi nǐ.)'],
      ['谢谢', 'xièxie', 'Động từ', 'Cảm ơn', '谢谢你的帮助。(Xièxie nǐ de bāngzhù.)'],
      ['图书馆', 'tú shū guǎn', 'Danh từ', 'Thư viện', '我想去图书馆看书。(Wǒ xiǎng qù túshūguǎn kàn shū.)'],
      ['运动', 'yùn dòng', 'Động từ', 'Vận động, thể thao', '我每天下午都去运动。(Wǒ měitiān xiàwǔ dōu qù yùndòng.)'],
      ['咖啡', 'kā fēi', 'Danh từ', 'Cà phê', '请给我一杯热咖啡。(Qǐng gěi wǒ yì bēi rè kāfēi.)'],
      ['帮助', 'bāng zhù', 'Động từ', 'Giúp đỡ, tương trợ', '谢谢你的热情帮助。(Xièxie nǐ de rèqíng bāngzhù.)'],
      ['高兴', 'gāo xìng', 'Tính từ', 'Vui vẻ, phấn khởi', '今天认识你我很高兴。(Jīntiān rènshi nǐ wǒ hěn gāoxìng.)'],
      ['音乐', 'yīn yuè', 'Danh từ', 'Âm nhạc', '你喜欢听中国音乐吗？(Nǐ xǐhuan tīng Zhōngguó yīnyuè ma?)']
    ];

    const VOCAB_POS_BADGE_MAP = {
      'danh tu': 'status-mint',
      'dong tu': 'status-pink',
      'tinh tu': 'status-purple',
      'chao hoi': 'status-peach'
    };

    let parsedImportRows = [];

    function parseVocabRows(rawText) {
      const matrix = parseRawTextToMatrix(rawText);
      const rows = [];
      matrix.forEach(function (rawCols, idx) {
        const cols = rawCols.slice();
        while (cols.length > 0 && !cols[cols.length - 1]) {
          cols.pop();
        }
        const joinedNorm = normalizePlainKey(cols.join(' '));
        // Bỏ qua dòng tiêu đề nếu có (hỗ trợ cả tiếng Việt có dấu, không dấu và tiếng Anh)
        if (idx === 0) {
          if (
            joinedNorm.indexOf('chu han') >= 0 ||
            joinedNorm.indexOf('han tu') >= 0 ||
            joinedNorm.indexOf('hanzi') >= 0 ||
            joinedNorm.indexOf('pinyin') >= 0 ||
            joinedNorm.indexOf('phien am') >= 0 ||
            (joinedNorm.indexOf('word') >= 0 && joinedNorm.indexOf('meaning') >= 0) ||
            (joinedNorm.indexOf('tu vung') >= 0 && joinedNorm.indexOf('nghia') >= 0)
          ) {
            return;
          }
        }

        if (cols.length < 2) return;
        const word = cols[0];
        if (!word) return;

        let ipa = 'pinyin';
        let pos = 'Danh từ';
        let meaning = '';
        let exampleEn = '';
        let exampleVi = '';

        if (cols.length === 2) {
          meaning = cols[1];
        } else if (cols.length === 3) {
          ipa = cols[1] || 'pinyin';
          meaning = cols[2];
        } else if (cols.length === 4) {
          ipa = cols[1] || 'pinyin';
          pos = cols[2] || 'Danh từ';
          meaning = cols[3];
        } else if (cols.length === 5) {
          ipa = cols[1] || 'pinyin';
          pos = cols[2] || 'Danh từ';
          meaning = cols[3];
          exampleEn = cols[4];
        } else if (cols.length >= 6) {
          ipa = cols[1] || 'pinyin';
          pos = cols[2] || 'Danh từ';
          meaning = cols[3];
          exampleEn = cols[4];
          exampleVi = cols[5];
        }

        rows.push({
          word: word,
          ipa: ipa,
          part_of_speech: pos,
          meaning_vi: meaning,
          example_en: exampleEn || ('我每天练习"' + word + '"。'),
          example_vi: exampleVi || meaning
        });
      });
      return rows;
    }

    function updateImportPreview(rows) {
      parsedImportRows = rows;
      if (!excelPreviewContainer || !excelPreviewTbody || !btnConfirmVocabImport) return;
      if (rows.length === 0) {
        excelPreviewContainer.style.display = 'none';
        btnConfirmVocabImport.disabled = true;
        return;
      }
      excelPreviewContainer.style.display = 'block';
      if (excelPreviewCount) excelPreviewCount.textContent = rows.length;
      btnConfirmVocabImport.disabled = false;

      excelPreviewTbody.innerHTML = rows.map(function (r, i) {
        return (
          '<tr>' +
          '<td>' + (i + 1) + '</td>' +
          '<td><strong>' + escapeHtml(r.word) + '</strong></td>' +
          '<td class="tabular-nums" style="color:var(--color-primary-deep);">' + escapeHtml(r.ipa) + '</td>' +
          '<td>' + escapeHtml(r.part_of_speech) + '</td>' +
          '<td>' + escapeHtml(r.meaning_vi) + '</td>' +
          '<td style="font-size:0.75rem;color:var(--color-muted-foreground);">' + escapeHtml(r.example_en) + '</td>' +
          '</tr>'
        );
      }).join('');
    }

    function renderVocabTemplateTable() {
      if (!vocabTplSheetThead || !vocabTplSheetTbody) return;
      vocabTplSheetThead.innerHTML = buildTemplateSheetHeaderHtml(VOCAB_TEMPLATE_HEADERS);
      vocabTplSheetTbody.innerHTML = VOCAB_TEMPLATE_ROWS.map(function (row, idx) {
        const posNorm = normalizePlainKey(row[2]);
        const posCls = VOCAB_POS_BADGE_MAP[posNorm] || 'status-sky';
        return (
          '<tr>' +
            '<td class="col-idx-cell">' + (idx + 1) + '</td>' +
            '<td><strong>' + escapeHtml(row[0]) + '</strong></td>' +
            '<td class="tabular-nums" style="color:var(--color-primary-deep);">' + escapeHtml(row[1]) + '</td>' +
            '<td><span class="status-badge ' + posCls + '" style="font-size:0.75rem;">' + escapeHtml(row[2]) + '</span></td>' +
            '<td>' + escapeHtml(row[3]) + '</td>' +
            '<td style="color:var(--color-muted-foreground);">' + escapeHtml(row[4]) + '</td>' +
          '</tr>'
        );
      }).join('');
    }

    function switchVocabImportTab(tabName) {
      const uploadView = document.getElementById('vocab-import-view-upload');
      const tplView = document.getElementById('vocab-import-view-template');
      document.querySelectorAll('[data-vocab-import-tab]').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-vocab-import-tab') === tabName);
      });
      if (uploadView) uploadView.style.display = tabName === 'upload' ? 'block' : 'none';
      if (tplView) tplView.style.display = tabName === 'template' ? 'block' : 'none';
      if (tabName === 'template') renderVocabTemplateTable();
    }

    function downloadVocabTemplateExcel() {
      exportExcelTemplateWorkbook({
        sheetName: 'Tu_Vung_Mau',
        headers: VOCAB_TEMPLATE_HEADERS,
        rows: VOCAB_TEMPLATE_ROWS,
        colWidths: [
          { wch: 16 }, { wch: 20 }, { wch: 14 }, { wch: 26 }, { wch: 48 }
        ],
        guideSheetName: 'Huong_Dan_Cot',
        guideRows: [
          ['Cột Excel', 'Tên cột', 'Bắt buộc?', 'Mô tả & Ví dụ nhập đúng'],
          ['Cột A', 'Chữ Hán', 'Bắt buộc', 'Từ hoặc cụm từ tiếng Trung (VD: 图书馆, 谢谢)'],
          ['Cột B', 'Pinyin', 'Khuyên nhập', 'Phiên âm Pinyin kèm dấu thanh (VD: tú shū guǎn). Có thể bỏ trống nếu chỉ nhập 2 cột (A: Chữ Hán, B: Nghĩa).'],
          ['Cột C', 'Từ loại', 'Tùy chọn', 'Danh từ, Động từ, Tính từ, Chào hỏi, Phó từ... (mặc định: Danh từ nếu bỏ trống).'],
          ['Cột D', 'Nghĩa tiếng Việt', 'Bắt buộc', 'Nghĩa tiếng Việt ngắn gọn, dễ hiểu (VD: Thư viện).'],
          ['Cột E', 'Câu ví dụ', 'Tùy chọn', 'Câu ví dụ minh họa tiếng Trung (có thể kèm Pinyin trong ngoặc). Bỏ trống hệ thống tự tạo câu mẫu.'],
          ['Cột F', 'Nghĩa câu ví dụ', 'Tùy chọn', 'Nghĩa tiếng Việt của câu ví dụ (có thể thêm nếu muốn hiển thị chi tiết).']
        ],
        guideColWidths: [
          { wch: 14 }, { wch: 22 }, { wch: 14 }, { wch: 62 }
        ],
        xlsxFilename: 'StudySnap_Template_Tu_Vung.xlsx',
        csvFilename: 'StudySnap_Template_Tu_Vung.csv',
        xlsxToast: 'Đã tải xuống file Excel mẫu StudySnap_Template_Tu_Vung.xlsx!',
        csvToast: 'Đã tải xuống file template CSV từ vựng (mở trực tiếp bằng Excel)!'
      });
    }

    function buildVocabExportSlug(snap) {
      const key = String((snap && snap.sourceKey) || 'tu-vung').trim();
      const hskLesson = snap && snap.hskLessonFilter && snap.hskLessonFilter !== 'all'
        ? ('_Bai_' + String(snap.hskLessonFilter).trim())
        : '';
      if (key === 'hsk-1') return 'HSK_1_3.0' + hskLesson;
      if (key === 'hsk-2') return 'HSK_2_3.0' + hskLesson;
      if (key === 'hsk-3') return 'HSK_3_3.0' + hskLesson;
      const rawTitle = String((snap && snap.sourceLabel) || key).replace(/\s*\(\s*\d+\s*từ\s*\)\s*$/i, '').trim();
      const plain = normalizePlainKey(rawTitle)
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 48);
      return plain || 'Tu_Vung';
    }

    function exportVocabToExcel() {
      ensureVocabSuiteConfigured();
      const snap = (window.StudySnapVocabSuite && typeof window.StudySnapVocabSuite.getState === 'function')
        ? window.StudySnapVocabSuite.getState()
        : null;
      const items = snap && Array.isArray(snap.activeItems) ? snap.activeItems : [];
      if (!items.length) {
        showToast('Bộ từ vựng đang chọn chưa có từ nào để xuất Excel. Hãy chọn bài học có từ hoặc Kho HSK 1–3!');
        return;
      }

      const headers = [
        'Chữ Hán',
        'Pinyin',
        'Từ loại',
        'Nghĩa tiếng Việt',
        'Câu ví dụ',
        'Nghĩa câu ví dụ',
        'Thuộc bài'
      ];
      const rows = items.map(function (v) {
        const lessonLabel = v.isHskLevel
          ? (String(v.lesson_title || '').trim() + ' - Bài ' + (v.lesson_num || ''))
          : String(v.lesson_title || v.lesson_short || v.lesson_id || '').trim();
        return [
          String(v.word || '').trim(),
          String(v.pinyin || v.ipa || '').trim(),
          String(v.part_of_speech || '').trim(),
          String(v.meaning || v.meaning_vi || '').trim(),
          String(v.example || v.example_en || '').trim(),
          String(v.example_vi || '').trim(),
          lessonLabel
        ];
      });

      const slug = buildVocabExportSlug(snap);
      const sourceLabel = String((snap && snap.sourceLabel) || 'Kho từ vựng StudySnap').trim();
      const cleanLabel = sourceLabel.replace(/\s*\(\s*\d+\s*từ\s*\)\s*$/i, '').trim() || sourceLabel;
      const exportedAt = new Date().toLocaleDateString('vi-VN');
      const baseFilename = 'StudySnap_Tu_Vung_' + slug;

      exportExcelTemplateWorkbook({
        sheetName: 'Tu_Vung',
        headers: headers,
        rows: rows,
        colWidths: [
          { wch: 16 },
          { wch: 22 },
          { wch: 14 },
          { wch: 30 },
          { wch: 44 },
          { wch: 34 },
          { wch: 38 }
        ],
        guideSheetName: 'Thong_Tin',
        guideRows: [
          ['Thông tin tệp từ vựng StudySnap', 'Giá trị'],
          ['Nguồn từ vựng', cleanLabel],
          ['Tổng số từ xuất ra', String(rows.length)],
          ['Ngày xuất file', exportedAt],
          ['Ghi chú tương thích', 'File giữ nguyên cấu trúc 6 cột đầu chuẩn của StudySnap (Chữ Hán | Pinyin | Từ loại | Nghĩa tiếng Việt | Câu ví dụ | Nghĩa câu ví dụ). Cô giáo có thể chỉnh sửa hoặc bổ sung thêm từ rồi dùng nút "Nhập từ Excel / CSV" để nhập lại vào bất kỳ bài học nào.']
        ],
        guideColWidths: [
          { wch: 28 },
          { wch: 76 }
        ],
        xlsxFilename: baseFilename + '.xlsx',
        csvFilename: baseFilename + '.csv',
        xlsxToast: 'Đã xuất ' + rows.length + ' từ vựng (' + cleanLabel + ') ra file ' + baseFilename + '.xlsx!',
        csvToast: 'Đã xuất ' + rows.length + ' từ vựng (' + cleanLabel + ') ra file CSV (mở trực tiếp bằng Excel)!'
      });
    }

    function fillVocabSampleIntoImport() {
      const sampleText = VOCAB_TEMPLATE_ROWS.map(function (r) {
        return r.join('\t');
      }).join('\n');
      if (excelPasteText) excelPasteText.value = sampleText;
      const rows = parseVocabRows(sampleText);
      updateImportPreview(rows);
      switchVocabImportTab('upload');
      showToast('Đã nạp ' + rows.length + ' từ vựng mẫu chuẩn 5 cột vào khung xem trước!');
    }

    function closeVocabExcelModal() {
      if (modalVocabExcel) modalVocabExcel.classList.remove('is-open', 'is-visible');
    }

    const importVocabCustomWrap = document.getElementById('import-vocab-custom-lesson-wrap');
    const importVocabCustomTitleInp = document.getElementById('import-vocab-custom-lesson-title');
    if (importVocabLessonSelect && importVocabCustomWrap) {
      importVocabLessonSelect.addEventListener('change', function () {
        const isCustom = importVocabLessonSelect.value === '__new__';
        importVocabCustomWrap.style.display = isCustom ? 'block' : 'none';
        if (isCustom && importVocabCustomTitleInp) importVocabCustomTitleInp.focus();
      });
    }

    if (btnOpenVocabModal) {
      btnOpenVocabModal.addEventListener('click', function () {
        if (modalVocabExcel) {
          if (importVocabLessonSelect) {
            const lessons = getLessons();
            const firstId = lessons[0] ? lessons[0].lesson_id : '__new__';
            const preferred = (ui.selectedLesson && ui.selectedLesson !== 'all' && !isBuiltInVocabBankKey(ui.selectedLesson) && lessons.some(function (l) { return l.lesson_id === ui.selectedLesson; }))
              ? ui.selectedLesson
              : firstId;
            populateLessonDropdown(importVocabLessonSelect, preferred);
            if (importVocabCustomWrap) {
              importVocabCustomWrap.style.display = importVocabLessonSelect.value === '__new__' ? 'block' : 'none';
            }
          }
          renderVocabTemplateTable();
          switchVocabImportTab('upload');
          modalVocabExcel.classList.add('is-open', 'is-visible');
        }
      });
    }

    if (btnCloseVocabModal) btnCloseVocabModal.addEventListener('click', closeVocabExcelModal);
    if (btnCancelVocabImport) btnCancelVocabImport.addEventListener('click', closeVocabExcelModal);
    if (modalVocabExcel) {
      modalVocabExcel.addEventListener('click', function (ev) {
        if (ev.target === modalVocabExcel) closeVocabExcelModal();
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && modalVocabExcel && modalVocabExcel.classList.contains('is-open')) {
        closeVocabExcelModal();
      }
    });

    document.querySelectorAll('[data-vocab-import-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchVocabImportTab(btn.getAttribute('data-vocab-import-tab'));
      });
    });

    if (btnJumpVocabTemplateView) {
      btnJumpVocabTemplateView.addEventListener('click', function () {
        switchVocabImportTab('template');
      });
    }

    if (btnDownloadVocabTpl) btnDownloadVocabTpl.addEventListener('click', downloadVocabTemplateExcel);
    if (btnExportVocabExcel) btnExportVocabExcel.addEventListener('click', exportVocabToExcel);
    if (btnPasteSample) btnPasteSample.addEventListener('click', fillVocabSampleIntoImport);
    if (btnUseVocabTemplateInImport) btnUseVocabTemplateInImport.addEventListener('click', fillVocabSampleIntoImport);

    if (excelPasteText) {
      excelPasteText.addEventListener('input', function () {
        const rows = parseVocabRows(excelPasteText.value);
        updateImportPreview(rows);
      });
    }

    function handleVocabExcelFile(file) {
      readSpreadsheetFileAsMatrix(
        file,
        function (matrix) {
          const tsvText = matrix
            .map(function (row) {
              return row.map(function (c) { return String(c || '').replace(/[\r\n\t]+/g, ' '); }).join('\t');
            })
            .join('\n');
          if (excelPasteText) excelPasteText.value = tsvText;
          updateImportPreview(parseVocabRows(tsvText));
        },
        function (errMsg) {
          showToast(errMsg);
        }
      );
    }

    if (importVocabFileInput) {
      importVocabFileInput.addEventListener('change', function (ev) {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        handleVocabExcelFile(file);
      });
    }

    if (excelDropZone) {
      excelDropZone.addEventListener('click', function () {
        if (importVocabFileInput) importVocabFileInput.click();
      });
      excelDropZone.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          if (importVocabFileInput) importVocabFileInput.click();
        }
      });
      excelDropZone.addEventListener('dragover', function (e) {
        e.preventDefault();
        excelDropZone.classList.add('is-dragover');
      });
      excelDropZone.addEventListener('dragleave', function () {
        excelDropZone.classList.remove('is-dragover');
      });
      excelDropZone.addEventListener('drop', function (e) {
        e.preventDefault();
        excelDropZone.classList.remove('is-dragover');
        const file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) {
          handleVocabExcelFile(file);
        }
      });
    }

    if (btnConfirmVocabImport) {
      btnConfirmVocabImport.addEventListener('click', async function () {
        if (!parsedImportRows || parsedImportRows.length === 0) return;
        let targetLessonId = (importVocabLessonSelect && importVocabLessonSelect.value) || '__new__';
        let targetLessonTitle = '';
        if (targetLessonId === '__new__') {
          const customTitle = importVocabCustomTitleInp ? importVocabCustomTitleInp.value.trim() : '';
          if (!customTitle) {
            showToast('Vui lòng nhập tên bài học mới để nhập từ vựng!');
            if (importVocabCustomTitleInp) importVocabCustomTitleInp.focus();
            return;
          }
          const created = resolveOrCreateCustomLesson(customTitle);
          targetLessonId = created.lesson_id;
          targetLessonTitle = created.title;
        } else {
          const targetLessonObj = getLessons().find(function (l) { return l.lesson_id === targetLessonId; });
          targetLessonTitle = targetLessonObj ? targetLessonObj.title : ('Bài ' + targetLessonId);
        }

        const newVocabs = parsedImportRows.map(function (r, idx) {
          return {
            vocab_id: 'V_' + Date.now() + '_' + idx,
            lesson_id: targetLessonId,
            lesson_title: targetLessonTitle,
            word: r.word,
            ipa: r.ipa,
            part_of_speech: r.part_of_speech,
            meaning_vi: r.meaning_vi,
            example_en: r.example_en,
            example_vi: r.example_vi
          };
        });

        await runWithLoading(
          btnConfirmVocabImport,
          'Đang nhập ' + newVocabs.length + ' từ...',
          async function () {
            await window.StudySnapStore.batchAddVocabulary(state, newVocabs);
          },
          newVocabs.length >= 15
            ? {
                title: 'Đang nhập danh sách từ vựng...',
                desc: 'Hệ thống đang lưu ' + newVocabs.length + ' từ vựng vào kho bài học.'
              }
            : null
        );
        showToast('Đã nạp thành công ' + newVocabs.length + ' từ vựng vào ' + targetLessonTitle + '!');

        if (modalVocabExcel) modalVocabExcel.classList.remove('is-open', 'is-visible');
        if (excelPasteText) excelPasteText.value = '';
        if (importVocabFileInput) importVocabFileInput.value = '';
        if (importVocabCustomTitleInp) importVocabCustomTitleInp.value = '';
        if (importVocabCustomWrap) importVocabCustomWrap.style.display = 'none';
        updateImportPreview([]);
        ui.selectedLesson = targetLessonId;
        renderAll();
        if (window.StudySnapVocabSuite && typeof window.StudySnapVocabSuite.selectSource === 'function') {
          window.StudySnapVocabSuite.selectSource(targetLessonId, { subTab: 'list' });
        }
      });
    }

    // =========================================================================
    // XỬ LÝ NHẬP ĐỀ LUYỆN TẬP CUỐI BUỔI TỪ EXCEL & XEM FILE TEMPLATE (TAB 1)
    // =========================================================================
    const modalPracticeExcel = document.getElementById('modal-import-practice-excel');
    const btnOpenPracticeImport = document.getElementById('btn-open-import-practice-modal');
    const btnOpenPracticeImportSticky = document.getElementById('btn-open-import-practice-sticky');
    const btnClosePracticeImport = document.getElementById('btn-close-practice-import');
    const btnCancelPracticeImport = document.getElementById('btn-cancel-practice-import');
    const practiceImportModeSel = document.getElementById('import-practice-mode');
    const practiceNewMetaBox = document.getElementById('import-practice-new-meta');
    const practiceNewTitleInput = document.getElementById('import-practice-new-title');
    const practiceNewTagInput = document.getElementById('import-practice-new-tag');
    const practiceFileInput = document.getElementById('import-practice-file-input');
    const practiceDropZone = document.getElementById('practice-excel-drop-zone');
    const practicePasteTextarea = document.getElementById('practice-excel-paste');
    const practicePreviewBox = document.getElementById('practice-excel-preview');
    const practicePreviewTbody = document.getElementById('practice-excel-preview-tbody');
    const practiceSecCountEl = document.getElementById('practice-import-sec-count');
    const practiceQCountEl = document.getElementById('practice-import-q-count');
    const practiceScoreCountEl = document.getElementById('practice-import-score-count');
    const practiceWarningsBox = document.getElementById('practice-import-warnings');
    const btnConfirmPracticeImport = document.getElementById('btn-confirm-practice-import');
    const btnDownloadPracticeTpl = document.getElementById('btn-download-practice-template');
    const btnFillPracticeSample = document.getElementById('btn-fill-practice-sample');
    const btnJumpTemplateView = document.getElementById('btn-jump-to-template-view');
    const btnUseTemplateInImport = document.getElementById('btn-use-template-in-import');
    const tplSheetThead = document.getElementById('practice-template-sheet-thead');
    const tplSheetTbody = document.getElementById('practice-template-sheet-tbody');

    const PRACTICE_TEMPLATE_HEADERS = [
      'Dạng bài',
      'Tên phần',
      'Câu hỏi / Đề bài',
      'Pinyin / Ngữ cảnh / Gợi ý',
      'Đáp án A',
      'Đáp án B',
      'Đáp án C',
      'Đáp án D',
      'Đáp án đúng',
      'Giải thích / Ghi chú',
      'Link Audio (Nghe)'
    ];

    const PRACTICE_TEMPLATE_ROWS = [
      ['Nối từ', 'Phần 1: Nối từ', '你好', 'nǐ hǎo', '', '', '', '', 'Xin chào', '', ''],
      ['Nối từ', 'Phần 1: Nối từ', '谢谢', 'xièxie', '', '', '', '', 'Cảm ơn', '', ''],
      ['Nối từ', 'Phần 1: Nối từ', '再见', 'zàijiàn', '', '', '', '', 'Tạm biệt', '', ''],
      ['Trắc nghiệm', 'Phần 2: Trắc nghiệm', 'Khi gặp cô giáo, câu chào nào trang trọng nhất?', '您', '老师，您好！', '老师，早！', '再见！', '没关系！', 'A', 'Dùng kính ngữ 您 (nín) với thầy cô và người lớn tuổi.', ''],
      ['Trắc nghiệm', 'Phần 2: Trắc nghiệm', 'Khi bạn nói "谢谢", câu đáp lại lịch sự là gì?', '不客气', '对不起', '没关系', '不客气', '谢谢你', 'C', '"不客气" (bú kèqi) nghĩa là "Đừng khách sáo".', ''],
      ['Điền từ', 'Phần 3: Điền từ có ngân hàng từ', '李老师，____好！', 'Chào cô Lý ạ (kính trọng)', '', '', '', '', '您', '吗, 呢', ''],
      ['Điền từ', 'Phần 3: Điền từ có ngân hàng từ', 'A: 对不起！ B: ____。', 'Không sao đâu', '', '', '', '', '没关系', '', ''],
      ['Sửa câu sai', 'Phần 4: Sửa câu sai', '大家们好！', 'Chào mọi người trong lớp', '', '', '', '', '大家好！ / 大家好', 'Chữ 大家 đã mang nghĩa số nhiều, không thêm 们.', ''],
      ['Sửa câu sai', 'Phần 4: Sửa câu sai', '我很很高兴。', 'Diễn đạt rất vui mừng', '', '', '', '', '我很高兴。 / 我很高兴', 'Phó từ 很 không lặp lại thành 很很.', ''],
      ['Dịch câu', 'Phần 5: Dịch câu', 'Xin chào các bạn!', 'vi->zh', '', '', '', '', '你们好！ / 大家好！', '"Các bạn" dùng 你们 hoặc 大家.', ''],
      ['Dịch câu', 'Phần 5: Dịch câu', '认识你，我也很高兴。', 'zh->vi', '', '', '', '', 'thu_cong', 'Gợi ý chấm: Làm quen với bạn, tôi cũng rất vui.', ''],
      ['Nghe hiểu', 'Text 4: Nghe hiểu', '李文回北京的路上花了多长时间？', '在宾馆房间，李文在写日记。', '几个小时', '十几个小时', '几十个小时', '', 'B', 'Trong bài nghe nhân vật nói mất 十几个小时.', ''],
      ['Nghe hiểu', 'Text 4: Nghe hiểu', '李文觉得王老师的姐姐看起来怎么样？', '在宾馆房间，李文在写日记。', '很累', '很年轻', '很像王老师', '', 'B', 'Chị gái thầy Vương trông rất trẻ (很年轻).', '']
    ];

    const SECTION_BADGE_MAP = {
      matching: { label: 'Nối từ', cls: 'status-pink' },
      multiple_choice: { label: 'Trắc nghiệm', cls: 'status-mint' },
      fill_blank_wordbank: { label: 'Điền từ', cls: 'status-purple' },
      error_correction: { label: 'Sửa câu sai', cls: 'status-peach' },
      translation: { label: 'Dịch câu', cls: 'status-sky' },
      listening_mc: { label: 'Nghe hiểu', cls: 'status-yellow' },
      short_answer: { label: 'Trả lời ngắn', cls: 'status-teal' }
    };

    let parsedPracticeResult = { sections: [], warnings: [], totalItems: 0, totalScore: 0 };
    let activeTemplateFilter = 'all';

    function normalizePlainKey(str) {
      return String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim();
    }

    function resolveImportedSectionType(rawType) {
      const k = normalizePlainKey(rawType);
      if (!k) return '';
      if (k === '1' || k.indexOf('noi tu') >= 0 || k.indexOf('matching') >= 0 || k.indexOf('ghep') >= 0) return 'matching';
      if (k === '2' || k.indexOf('trac nghiem') >= 0 || k.indexOf('multiple') >= 0 || k === 'mc' || k === 'mcq') return 'multiple_choice';
      if (k === '3' || k.indexOf('dien tu') >= 0 || k.indexOf('fill') >= 0 || k.indexOf('wordbank') >= 0) return 'fill_blank_wordbank';
      if (k === '4' || k.indexOf('sua cau') >= 0 || k.indexOf('sua sai') >= 0 || k.indexOf('error') >= 0 || k.indexOf('correction') >= 0) return 'error_correction';
      if (k === '5' || k.indexOf('dich') >= 0 || k.indexOf('translat') >= 0) return 'translation';
      if (k === '6' || k.indexOf('nghe') >= 0 || k.indexOf('listen') >= 0) return 'listening_mc';
      return null;
    }

    function resolveMcCorrectIndex(rawAns, options) {
      const cleaned = String(rawAns || '').trim();
      const upper = cleaned.toUpperCase();
      const letterIdx = { A: 0, B: 1, C: 2, D: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
      if (Object.prototype.hasOwnProperty.call(letterIdx, upper)) {
        return { index: letterIdx[upper], matched: true };
      }
      if (cleaned && Array.isArray(options)) {
        const target = normalizePlainKey(cleaned);
        const found = options.findIndex(function (opt) {
          return opt && normalizePlainKey(opt) === target;
        });
        if (found >= 0) return { index: found, matched: true };
      }
      return { index: 0, matched: cleaned === '' };
    }

    function parsePracticeMatrix(matrix) {
      const buckets = [];
      const warnings = [];
      let lastType = '';
      let lastSectionTitle = '';
      const baseTs = Date.now();

      function isHeaderRow(cols) {
        const c0 = normalizePlainKey(cols[0]);
        const c2 = normalizePlainKey(cols[2]);
        return (
          c0 === 'dang bai' ||
          c0 === 'a: dang bai' ||
          c0 === 'loai cau' ||
          c0 === 'type' ||
          c2.indexOf('cau hoi / de bai') >= 0
        );
      }

      (matrix || []).forEach(function (rawCols, rowIdx) {
        const cols = [];
        for (let c = 0; c < 11; c++) {
          cols.push(rawCols[c] !== undefined && rawCols[c] !== null ? String(rawCols[c]).trim() : '');
        }
        const hasAnyContent = cols.some(function (c) { return c !== ''; });
        if (!hasAnyContent) return;
        if (isHeaderRow(cols)) return;

        const excelRowNum = rowIdx + 1;
        let secType = resolveImportedSectionType(cols[0]);
        if (secType === null) {
          warnings.push('Dòng ' + excelRowNum + ': Không nhận diện được dạng bài "' + cols[0] + '".');
          return;
        }
        if (secType === '') {
          if (lastType && (cols[2] || cols[4] || cols[8])) {
            secType = lastType;
          } else {
            warnings.push('Dòng ' + excelRowNum + ': Thiếu tên Dạng bài ở cột A.');
            return;
          }
        }

        const explicitTitle = cols[1];
        const effectiveTitle = explicitTitle || (secType === lastType ? lastSectionTitle : '');
        const currentBucket = buckets.length > 0 ? buckets[buckets.length - 1] : null;
        let needNewBucket =
          !currentBucket ||
          currentBucket.type !== secType ||
          (explicitTitle && normalizePlainKey(explicitTitle) !== normalizePlainKey(currentBucket.rawTitle));

        if (!needNewBucket && secType === 'listening_mc' && !explicitTitle && cols[3] && currentBucket.contextTitle && cols[3] !== currentBucket.contextTitle) {
          needNewBucket = true;
        }

        if (needNewBucket) {
          buckets.push({
            type: secType,
            rawTitle: effectiveTitle,
            contextTitle: secType === 'listening_mc' ? cols[3] : '',
            rows: []
          });
        }

        buckets[buckets.length - 1].rows.push({ cols: cols, rowNum: excelRowNum });
        lastType = secType;
        lastSectionTitle = effectiveTitle;
      });

      const sections = [];
      let totalItems = 0;
      let totalScore = 0;

      buckets.forEach(function (bucket, bIdx) {
        const secNum = bIdx + 1;
        const t = bucket.type;
        const badgeInfo = SECTION_BADGE_MAP[t] || { label: t };
        const defaultTitle = 'Phần ' + secNum + ': ' + badgeInfo.label;
        const finalTitle = bucket.rawTitle || defaultTitle;
        const secId = 'sec_imp_' + t + '_' + baseTs + '_' + secNum;

        if (t === 'matching') {
          const left = [];
          const right = [];
          const answer = {};
          bucket.rows.forEach(function (r) {
            const hanzi = r.cols[2];
            const pinyin = r.cols[3];
            const meaning = r.cols[8] || r.cols[4];
            if (!hanzi && !meaning) return;
            const pairIdx = left.length;
            const leftId = pairIdx + 1;
            const rightId = pairIdx < 26 ? String.fromCharCode(65 + pairIdx) : ('R' + (pairIdx + 1));
            left.push({ id: leftId, hanzi: hanzi, pinyin: pinyin });
            right.push({ id: rightId, text: meaning });
            answer[String(leftId)] = rightId;
          });
          if (left.length === 0) return;
          totalItems += left.length;
          totalScore += left.length;
          sections.push({
            section_id: secId,
            section_num: secNum,
            type: 'matching',
            title: finalTitle,
            description: 'Nối chữ Hán và phiên âm pinyin ở cột trái với nghĩa tiếng Việt tương ứng ở cột phải.',
            max_score: left.length,
            data: { left: left, right: right, answer: answer }
          });
        } else if (t === 'multiple_choice') {
          const items = [];
          bucket.rows.forEach(function (r) {
            const prompt = r.cols[2];
            const speakWord = r.cols[3];
            const options = [r.cols[4], r.cols[5], r.cols[6], r.cols[7]];
            if (!prompt && !options.some(Boolean)) return;
            const ansRes = resolveMcCorrectIndex(r.cols[8], options);
            if (!ansRes.matched) {
              warnings.push('Dòng ' + r.rowNum + ': Đáp án đúng "' + r.cols[8] + '" chưa khớp A/B/C/D, tạm đặt về A.');
            }
            items.push({
              id: 'MC_' + baseTs + '_' + secNum + '_' + (items.length + 1),
              prompt: prompt,
              speakWord: speakWord,
              options: options,
              correctIndex: ansRes.index,
              explanation: r.cols[9] || ''
            });
          });
          if (items.length === 0) return;
          totalItems += items.length;
          totalScore += items.length;
          sections.push({
            section_id: secId,
            section_num: secNum,
            type: 'multiple_choice',
            title: finalTitle,
            description: 'Chọn đáp án chính xác nhất cho từng câu hỏi.',
            max_score: items.length,
            data: { items: items }
          });
        } else if (t === 'fill_blank_wordbank') {
          const items = [];
          const wordSet = [];
          const seenWords = {};
          function addWordUnique(w) {
            const val = String(w || '').trim();
            if (!val || seenWords[val]) return;
            seenWords[val] = true;
            wordSet.push(val);
          }

          bucket.rows.forEach(function (r) {
            const text = r.cols[2];
            const hint = r.cols[3];
            const answerWord = r.cols[8] || r.cols[4];
            const extraBankRaw = r.cols[9];
            if (!text && !answerWord) return;
            addWordUnique(answerWord);
            if (extraBankRaw) {
              extraBankRaw.split(/[,;\n\/]/).forEach(addWordUnique);
            }
            items.push({
              id: 'FB_' + baseTs + '_' + secNum + '_' + (items.length + 1),
              text: text,
              hint: hint,
              answer: answerWord
            });
          });
          if (items.length === 0) return;
          // Đảo nhẹ thứ tự ngân hàng từ để tránh lộ thứ tự 1-2-3
          const reorderedBank = wordSet.length > 2
            ? wordSet.filter(function (_, idx) { return idx % 2 === 1; }).concat(wordSet.filter(function (_, idx) { return idx % 2 === 0; }))
            : wordSet;
          totalItems += items.length;
          totalScore += items.length;
          sections.push({
            section_id: secId,
            section_num: secNum,
            type: 'fill_blank_wordbank',
            title: finalTitle,
            description: 'Chọn từ trong ngân hàng từ để điền vào chỗ trống "____".',
            max_score: items.length,
            data: { wordbank: reorderedBank, items: items }
          });
        } else if (t === 'error_correction') {
          const items = [];
          bucket.rows.forEach(function (r) {
            const wrong = r.cols[2];
            const situation = r.cols[3];
            const accRaw = r.cols[8] || r.cols[4];
            if (!wrong && !accRaw) return;
            const accepted = accRaw
              .split(/[\/;]/)
              .map(function (s) { return s.trim(); })
              .filter(Boolean);
            items.push({
              id: 'ERR_' + baseTs + '_' + secNum + '_' + (items.length + 1),
              wrong: wrong,
              situation: situation,
              accepted: accepted,
              explanation: r.cols[9] || ''
            });
          });
          if (items.length === 0) return;
          totalItems += items.length;
          totalScore += items.length;
          sections.push({
            section_id: secId,
            section_num: secNum,
            type: 'error_correction',
            title: finalTitle,
            description: 'Mỗi câu có một lỗi sai ngữ pháp, viết lại câu đúng vào ô nhập.',
            max_score: items.length,
            data: { items: items }
          });
        } else if (t === 'translation') {
          const items = [];
          bucket.rows.forEach(function (r) {
            const prompt = r.cols[2];
            if (!prompt) return;
            const dirNorm = normalizePlainKey(r.cols[3]);
            const direction = (dirNorm.indexOf('zh->vi') >= 0 || dirNorm.indexOf('zh-vi') >= 0 || dirNorm.indexOf('trung->viet') >= 0 || dirNorm.indexOf('trung - viet') >= 0)
              ? 'zh->vi'
              : 'vi->zh';
            const rawAns = r.cols[8] || r.cols[4];
            const ansNorm = normalizePlainKey(rawAns);
            const isManual = !rawAns || ansNorm === 'thu_cong' || ansNorm === 'thu cong' || ansNorm === 'manual' || ansNorm === 'cham tay';
            const accepted = isManual
              ? []
              : rawAns.split(/[\/;]/).map(function (s) { return s.trim(); }).filter(Boolean);
            items.push({
              id: 'TR_' + baseTs + '_' + secNum + '_' + (items.length + 1),
              direction: direction,
              mode: isManual ? 'manual' : 'exact',
              prompt: prompt,
              accepted: accepted,
              grading_note: isManual ? (r.cols[9] || '') : '',
              explanation: isManual ? '' : (r.cols[9] || '')
            });
          });
          if (items.length === 0) return;
          totalItems += items.length;
          totalScore += items.length;
          sections.push({
            section_id: secId,
            section_num: secNum,
            type: 'translation',
            title: finalTitle,
            description: 'Dịch câu theo đúng hướng yêu cầu (Việt → Trung hoặc Trung → Việt).',
            max_score: items.length,
            data: { items: items }
          });
        } else if (t === 'listening_mc') {
          const firstRowCols = bucket.rows[0].cols;
          const rawCtx = firstRowCols[3] || '';
          const ctxParts = rawCtx.split('||');
          const ctxTitle = (ctxParts[0] || '').trim();
          const ctxSub = (ctxParts[1] || '').trim() || 'Nghe đoạn hội thoại 2 lần rồi chọn đáp án đúng.';
          const labelCandidate = (bucket.rawTitle || '').split(':')[0].trim() || ('Bài nghe ' + secNum);

          const distinctAudioUrls = [];
          let hasPerQuestionHint = false;
          bucket.rows.forEach(function (r) {
            const typeKey = normalizePlainKey(r.cols[0] + ' ' + r.cols[1]);
            if (
              typeKey.indexOf('tung cau') >= 0 ||
              typeKey.indexOf('moi cau') >= 0 ||
              typeKey.indexOf('per_question') >= 0 ||
              typeKey.indexOf('nghe ngan') >= 0
            ) {
              hasPerQuestionHint = true;
            }
            const u = (r.cols[10] || '').trim();
            if (u && distinctAudioUrls.indexOf(u) < 0) distinctAudioUrls.push(u);
          });
          const listeningMode = distinctAudioUrls.length > 1 || hasPerQuestionHint ? 'per_question' : 'shared';

          let audioUrl = '';
          const items = [];

          bucket.rows.forEach(function (r) {
            const rowAudioUrl = (r.cols[10] || '').trim();
            if (listeningMode === 'shared' && !audioUrl && rowAudioUrl) {
              audioUrl = rowAudioUrl;
            }
            const prompt = r.cols[2];
            const options = [r.cols[4], r.cols[5], r.cols[6], r.cols[7]];
            if (!prompt && !options.some(Boolean)) return;
            const ansRes = resolveMcCorrectIndex(r.cols[8], options);
            if (!ansRes.matched) {
              warnings.push('Dòng ' + r.rowNum + ': Đáp án đúng "' + r.cols[8] + '" chưa khớp A/B/C/D, tạm đặt về A.');
            }
            const itemIdx = items.length + 1;
            items.push({
              id: 'LS_' + baseTs + '_' + secNum + '_' + itemIdx,
              prompt: prompt,
              audio_label: listeningMode === 'per_question' ? ('Câu ' + itemIdx) : '',
              audio_url: listeningMode === 'per_question' ? rowAudioUrl : '',
              audio_duration: '00:25',
              options: options,
              correctIndex: ansRes.index,
              explanation: (r.cols[9] || '').trim()
            });
          });
          if (items.length === 0) return;
          totalItems += items.length;
          totalScore += items.length;
          sections.push({
            section_id: secId,
            section_num: secNum,
            type: 'listening_mc',
            title: finalTitle,
            description:
              listeningMode === 'per_question'
                ? 'Nghe file âm thanh ở từng câu và chọn đáp án chính xác nhất.'
                : 'Nghe đoạn hội thoại và chọn đáp án chính xác nhất cho từng câu hỏi.',
            max_score: items.length,
            data: {
              listening_mode: listeningMode,
              context_label: labelCandidate,
              context_title: ctxTitle,
              context_subtitle: ctxSub,
              audio_label: 'Audio ' + secNum,
              audio_url: listeningMode === 'shared' ? audioUrl : '',
              audio_duration: '00:45',
              items: items
            }
          });
        }
      });

      return {
        sections: sections,
        warnings: warnings,
        totalItems: totalItems,
        totalScore: totalScore
      };
    }

    function renderPracticeTemplateTable() {
      if (!tplSheetThead || !tplSheetTbody) return;
      tplSheetThead.innerHTML = buildTemplateSheetHeaderHtml(PRACTICE_TEMPLATE_HEADERS);

      const filteredRows = PRACTICE_TEMPLATE_ROWS.filter(function (row) {
        if (activeTemplateFilter === 'all') return true;
        return resolveImportedSectionType(row[0]) === activeTemplateFilter;
      });

      tplSheetTbody.innerHTML = filteredRows.map(function (row, idx) {
        const t = resolveImportedSectionType(row[0]);
        const badge = SECTION_BADGE_MAP[t] || { label: row[0], cls: 'status-mint' };
        return '<tr>' +
          '<td class="col-idx-cell">' + (idx + 1) + '</td>' +
          row.map(function (cell, cIdx) {
            if (cIdx === 0) {
              return '<td><span class="status-badge ' + badge.cls + '" style="font-size:0.75rem;">' + escapeHtml(cell) + '</span></td>';
            }
            if (!cell) {
              return '<td style="color:var(--muted);opacity:0.45;">—</td>';
            }
            return '<td>' + escapeHtml(cell) + '</td>';
          }).join('') +
        '</tr>';
      }).join('');
    }

    function summarizeImportedSection(sec) {
      const d = sec.data || {};
      if (sec.type === 'matching') {
        const sample = (d.left || []).slice(0, 2).map(function (l, i) {
          const rightObj = (d.right || [])[i];
          return l.hanzi + (rightObj ? ' → ' + rightObj.text : '');
        }).join(' • ');
        return sample || ((d.left || []).length + ' cặp từ nối');
      }
      if (sec.type === 'multiple_choice') {
        const first = (d.items || [])[0];
        return first ? first.prompt : '';
      }
      if (sec.type === 'fill_blank_wordbank') {
        const wb = (d.wordbank || []).slice(0, 5).join(', ');
        return wb ? ('Ngân hàng từ: ' + wb) : '';
      }
      if (sec.type === 'error_correction') {
        const first = (d.items || [])[0];
        return first ? ('Câu sai: ' + first.wrong) : '';
      }
      if (sec.type === 'translation') {
        const first = (d.items || [])[0];
        return first ? (first.prompt + (first.mode === 'manual' ? ' (Chấm tay)' : ' (Tự động)')) : '';
      }
      if (sec.type === 'listening_mc') {
        const first = (d.items || [])[0];
        const ctx = d.context_title ? ('[' + d.context_title + '] ') : '';
        const modeTag = d.listening_mode === 'per_question' ? '(Mỗi câu 1 file nghe) ' : '(1 file nghe) ';
        return modeTag + ctx + (first ? first.prompt : '');
      }
      if (sec.type === 'short_answer') {
        const first = (d.items || [])[0];
        const mediaTags = [];
        if (d.image_url) mediaTags.push('Có ảnh');
        if (d.youtube_id || d.youtube_url) mediaTags.push('YouTube');
        if (d.audio_url) mediaTags.push('Audio');
        const prefix = mediaTags.length > 0 ? '[' + mediaTags.join(' + ') + '] ' : '';
        return prefix + (first ? first.prompt : ((d.items || []).length + ' câu điền ngắn'));
      }
      return '';
    }

    function updatePracticeImportPreview(matrix) {
      const res = parsePracticeMatrix(matrix);
      parsedPracticeResult = res;

      if (!practicePreviewBox || !practicePreviewTbody || !btnConfirmPracticeImport) return;
      if (res.sections.length === 0) {
        practicePreviewBox.style.display = res.warnings.length > 0 ? 'block' : 'none';
        if (practicePreviewTbody) practicePreviewTbody.innerHTML = '';
        if (practiceSecCountEl) practiceSecCountEl.textContent = '0 phần';
        if (practiceQCountEl) practiceQCountEl.textContent = '0 câu hỏi';
        if (practiceScoreCountEl) practiceScoreCountEl.textContent = '0 điểm';
        btnConfirmPracticeImport.disabled = true;
      } else {
        practicePreviewBox.style.display = 'block';
        if (practiceSecCountEl) practiceSecCountEl.textContent = res.sections.length + ' phần';
        if (practiceQCountEl) practiceQCountEl.textContent = res.totalItems + ' câu hỏi';
        if (practiceScoreCountEl) practiceScoreCountEl.textContent = res.totalScore + ' điểm';
        btnConfirmPracticeImport.disabled = false;

        practicePreviewTbody.innerHTML = res.sections.map(function (sec, idx) {
          const badge = SECTION_BADGE_MAP[sec.type] || { label: sec.type, cls: 'status-mint' };
          const itemCount = sec.type === 'matching'
            ? ((sec.data && sec.data.left && sec.data.left.length) || 0)
            : ((sec.data && sec.data.items && sec.data.items.length) || 0);
          return (
            '<tr>' +
              '<td class="tabular-nums"><strong>' + (idx + 1) + '</strong></td>' +
              '<td><span class="status-badge ' + badge.cls + '" style="font-size:0.75rem;">' + escapeHtml(badge.label) + '</span></td>' +
              '<td><strong>' + escapeHtml(sec.title) + '</strong></td>' +
              '<td class="tabular-nums">' + itemCount + ' câu</td>' +
              '<td class="tabular-nums">' + sec.max_score + 'đ</td>' +
              '<td style="font-size:0.75rem;color:var(--color-muted-foreground);">' + escapeHtml(summarizeImportedSection(sec)) + '</td>' +
            '</tr>'
          );
        }).join('');
      }

      if (practiceWarningsBox) {
        if (res.warnings.length > 0) {
          practiceWarningsBox.style.display = 'block';
          practiceWarningsBox.innerHTML =
            '<strong>Lưu ý định dạng (' + res.warnings.length + '):</strong><br>' +
            res.warnings.slice(0, 6).map(function (w) { return escapeHtml(w); }).join('<br>');
        } else {
          practiceWarningsBox.style.display = 'none';
          practiceWarningsBox.innerHTML = '';
        }
      }
    }

    function switchPracticeImportTab(tabName) {
      const uploadView = document.getElementById('practice-import-view-upload');
      const tplView = document.getElementById('practice-import-view-template');
      document.querySelectorAll('[data-practice-import-tab]').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-practice-import-tab') === tabName);
      });
      if (uploadView) uploadView.style.display = tabName === 'upload' ? 'block' : 'none';
      if (tplView) tplView.style.display = tabName === 'template' ? 'block' : 'none';
      if (tabName === 'template') renderPracticeTemplateTable();
    }

    function openPracticeExcelModal(defaultTab) {
      if (!modalPracticeExcel) return;
      renderPracticeTemplateTable();
      switchPracticeImportTab(defaultTab || 'upload');
      modalPracticeExcel.classList.add('is-open', 'is-visible');
    }

    function closePracticeExcelModal() {
      if (modalPracticeExcel) modalPracticeExcel.classList.remove('is-open', 'is-visible');
    }

    function fillPracticeSampleIntoImport() {
      const tsv = PRACTICE_TEMPLATE_ROWS.map(function (r) {
        return r.join('\t');
      }).join('\n');
      if (practicePasteTextarea) {
        practicePasteTextarea.value = tsv;
      }
      updatePracticeImportPreview(PRACTICE_TEMPLATE_ROWS);
      switchPracticeImportTab('upload');
      showToast('Đã nạp dữ liệu template mẫu (6 dạng bài) vào khung xem trước!');
    }

    function downloadPracticeTemplateExcel() {
      exportExcelTemplateWorkbook({
        sheetName: 'De_Luyen_Tap',
        headers: PRACTICE_TEMPLATE_HEADERS,
        rows: PRACTICE_TEMPLATE_ROWS,
        colWidths: [
          { wch: 15 }, { wch: 24 }, { wch: 36 }, { wch: 28 },
          { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 18 },
          { wch: 22 }, { wch: 38 }, { wch: 24 }
        ],
        guideSheetName: 'Huong_Dan_Cot',
        guideRows: [
          ['Dạng bài (Cột A)', 'Cột C (Câu hỏi / Đề bài)', 'Cột D (Pinyin / Ngữ cảnh / Gợi ý)', 'Cột E–H (Đáp án A–D)', 'Cột I (Đáp án đúng)', 'Cột J (Giải thích / Ghi chú)', 'Cột K (Link Audio)'],
          ['Nối từ', 'Chữ Hán', 'Phiên âm Pinyin', 'Bỏ trống', 'Nghĩa Tiếng Việt', 'Tùy chọn', 'Bỏ trống'],
          ['Trắc nghiệm', 'Nội dung câu hỏi', 'Từ phát âm mẫu (tùy chọn)', '4 lựa chọn A, B, C, D', 'Ghi A, B, C hoặc D', 'Giải thích đáp án sau nộp', 'Bỏ trống'],
          ['Điền từ', 'Câu có chỗ trống ____', 'Gợi ý nghĩa tiếng Việt', 'Bỏ trống', 'Từ cần điền (tự gom vào Ngân hàng từ)', 'Từ nhiễu thêm (ngăn cách dấu phẩy)', 'Bỏ trống'],
          ['Sửa câu sai', 'Câu sai đề bài', 'Tình huống giao tiếp', 'Bỏ trống', 'Các câu đúng ngăn cách dấu /', 'Giải thích lỗi sai', 'Bỏ trống'],
          ['Dịch câu', 'Câu cần dịch', 'vi->zh hoặc zh->vi', 'Bỏ trống', 'Đáp án mẫu (hoặc ghi thu_cong để chấm tay)', 'Gợi ý chấm / Giải thích', 'Bỏ trống'],
          ['Nghe hiểu', 'Câu hỏi nghe (1), (2)...', 'Tiêu đề ngữ cảnh bài nghe', '3 đáp án A–C (hoặc thêm D)', 'Ghi A, B, C hoặc D', 'Giải thích đáp án (tùy chọn)', 'Đường dẫn file âm thanh (URL)']
        ],
        guideColWidths: [
          { wch: 18 }, { wch: 26 }, { wch: 28 }, { wch: 24 }, { wch: 34 }, { wch: 34 }, { wch: 26 }
        ],
        xlsxFilename: 'StudySnap_Template_De_Luyen_Tap.xlsx',
        csvFilename: 'StudySnap_Template_De_Luyen_Tap.csv',
        xlsxToast: 'Đã tải xuống file Excel mẫu StudySnap_Template_De_Luyen_Tap.xlsx!',
        csvToast: 'Đã tải xuống file template CSV (mở trực tiếp bằng Excel)!'
      });
    }

    function handlePracticeExcelFile(file) {
      readSpreadsheetFileAsMatrix(
        file,
        function (matrix) {
          const tsvText = matrix
            .map(function (row) {
              return row.map(function (c) { return String(c || '').replace(/[\r\n\t]+/g, ' '); }).join('\t');
            })
            .join('\n');
          if (practicePasteTextarea) practicePasteTextarea.value = tsvText;
          updatePracticeImportPreview(matrix);
        },
        function (errMsg) {
          showToast(errMsg);
        }
      );
    }

    if (btnOpenPracticeImport) {
      btnOpenPracticeImport.addEventListener('click', function () {
        openPracticeExcelModal('upload');
      });
    }
    if (btnOpenPracticeImportSticky) {
      btnOpenPracticeImportSticky.addEventListener('click', function () {
        openPracticeExcelModal('upload');
      });
    }
    if (btnClosePracticeImport) btnClosePracticeImport.addEventListener('click', closePracticeExcelModal);
    if (btnCancelPracticeImport) btnCancelPracticeImport.addEventListener('click', closePracticeExcelModal);
    if (modalPracticeExcel) {
      modalPracticeExcel.addEventListener('click', function (ev) {
        if (ev.target === modalPracticeExcel) closePracticeExcelModal();
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && modalPracticeExcel && modalPracticeExcel.classList.contains('is-open')) {
        closePracticeExcelModal();
      }
    });

    document.querySelectorAll('[data-practice-import-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchPracticeImportTab(btn.getAttribute('data-practice-import-tab'));
      });
    });

    if (btnJumpTemplateView) {
      btnJumpTemplateView.addEventListener('click', function () {
        switchPracticeImportTab('template');
      });
    }

    document.querySelectorAll('[data-template-type-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTemplateFilter = btn.getAttribute('data-template-type-filter') || 'all';
        document.querySelectorAll('[data-template-type-filter]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        renderPracticeTemplateTable();
      });
    });

    if (btnDownloadPracticeTpl) btnDownloadPracticeTpl.addEventListener('click', downloadPracticeTemplateExcel);
    if (btnFillPracticeSample) btnFillPracticeSample.addEventListener('click', fillPracticeSampleIntoImport);
    if (btnUseTemplateInImport) btnUseTemplateInImport.addEventListener('click', fillPracticeSampleIntoImport);

    if (practiceImportModeSel) {
      practiceImportModeSel.addEventListener('change', function () {
        if (practiceNewMetaBox) {
          practiceNewMetaBox.style.display = practiceImportModeSel.value === 'new' ? 'grid' : 'none';
        }
      });
    }

    if (practicePasteTextarea) {
      practicePasteTextarea.addEventListener('input', function () {
        updatePracticeImportPreview(parseRawTextToMatrix(practicePasteTextarea.value));
      });
    }

    if (practiceFileInput) {
      practiceFileInput.addEventListener('change', function (ev) {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        handlePracticeExcelFile(file);
      });
    }

    if (practiceDropZone) {
      practiceDropZone.addEventListener('click', function () {
        if (practiceFileInput) practiceFileInput.click();
      });
      practiceDropZone.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          if (practiceFileInput) practiceFileInput.click();
        }
      });
      practiceDropZone.addEventListener('dragover', function (e) {
        e.preventDefault();
        practiceDropZone.classList.add('is-dragover');
      });
      practiceDropZone.addEventListener('dragleave', function () {
        practiceDropZone.classList.remove('is-dragover');
      });
      practiceDropZone.addEventListener('drop', function (e) {
        e.preventDefault();
        practiceDropZone.classList.remove('is-dragover');
        const file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) {
          handlePracticeExcelFile(file);
        }
      });
    }

    async function applyImportedSectionsToPractice(importedSections, opts) {
      const mode = (opts && opts.mode) || 'append';
      const firstNewId = importedSections[0] ? importedSections[0].section_id : null;
      let targetEx = null;

      if (mode === 'new' || !getActivePracticeExercise()) {
        const nextNum = (state.practiceExercises || []).length + 1;
        const title = (opts && opts.title && opts.title.trim()) || ((opts && opts.defaultTitlePrefix ? opts.defaultTitlePrefix : 'Bài luyện tập mới #') + nextNum);
        const tag = (opts && opts.tag && opts.tag.trim()) || ('Bài ' + nextNum);
        const totalScore = importedSections.reduce(function (sum, s) { return sum + Number(s.max_score || 0); }, 0);
        const customThresh = opts && opts.thresholds;
        targetEx = {
          exercise_id: 'EX_' + Date.now(),
          title: title,
          lesson_tag: tag,
          total_score: totalScore,
          thresholds: {
            good: (customThresh && Number(customThresh.good) > 0) ? Number(customThresh.good) : Math.max(1, Math.round(totalScore * 0.7)),
            very_good: (customThresh && Number(customThresh.very_good) > 0) ? Number(customThresh.very_good) : Math.max(1, Math.round(totalScore * 0.85))
          },
          sections: importedSections
        };
        if (!Array.isArray(state.practiceExercises)) state.practiceExercises = [];
        ui.selectedPracticeExId = targetEx.exercise_id;
        ensurePracticeFilterIncludesExercise(targetEx.exercise_id);
      } else {
        collectExerciseFromDom();
        targetEx = getActivePracticeExercise();
        if (mode === 'replace') {
          targetEx.sections = importedSections;
        } else {
          if (!Array.isArray(targetEx.sections)) targetEx.sections = [];
          targetEx.sections = targetEx.sections.concat(importedSections);
        }
        targetEx.sections.forEach(function (sec, idx) {
          sec.section_num = idx + 1;
        });
        targetEx.total_score = targetEx.sections.reduce(function (sum, s) {
          return sum + Number(s.max_score || 0);
        }, 0);
        if (!targetEx.thresholds) targetEx.thresholds = { good: 1, very_good: 1 };
        targetEx.thresholds.good = Math.max(1, Math.round(targetEx.total_score * 0.7));
        targetEx.thresholds.very_good = Math.max(1, Math.round(targetEx.total_score * 0.85));
      }

      const saveRes = await runWithLoading(
        (opts && opts.triggerBtn) || null,
        'Đang nhập vào đề...',
        async function () {
          return await window.StudySnapStore.savePracticeExercise(state, targetEx);
        },
        {
          title: (opts && opts.loadingTitle) || 'Đang lưu bài luyện tập mới...',
          desc: (opts && opts.loadingDesc) || ('Hệ thống đang lưu ' + importedSections.length + ' phần lên máy chủ.')
        }
      );
      if (saveRes && saveRes.ok === false) {
        alert(saveRes.error || 'Không thể lưu đề vừa nhập lên máy chủ. Vui lòng thử lại.');
        return null;
      }
      clearPracticeExerciseDirty(targetEx.exercise_id);
      switchPracticeSubView('builder');
      renderAll();

      if (firstNewId) {
        setTimeout(function () {
          const newCard = document.querySelector('[data-sec-card="' + firstNewId + '"]');
          if (newCard) {
            newCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
      }
      return targetEx;
    }

    if (btnConfirmPracticeImport) {
      btnConfirmPracticeImport.addEventListener('click', async function () {
        if (!parsedPracticeResult || !parsedPracticeResult.sections || parsedPracticeResult.sections.length === 0) return;

        const mode = (practiceImportModeSel && practiceImportModeSel.value) || 'append';
        const importedSections = JSON.parse(JSON.stringify(parsedPracticeResult.sections));
        const totalItems = parsedPracticeResult.totalItems;
        const totalScore = parsedPracticeResult.totalScore;
        const savedEx = await applyImportedSectionsToPractice(importedSections, {
          mode: mode,
          title: practiceNewTitleInput ? practiceNewTitleInput.value : '',
          tag: practiceNewTagInput ? practiceNewTagInput.value : '',
          defaultTitlePrefix: 'Bài luyện tập nhập Excel #',
          triggerBtn: btnConfirmPracticeImport,
          loadingTitle: 'Đang nhập đề luyện tập từ Excel...',
          loadingDesc: 'Hệ thống đang lưu ' + importedSections.length + ' phần (' + totalItems + ' câu hỏi) lên máy chủ.'
        });
        if (!savedEx) return;

        closePracticeExcelModal();
        if (practicePasteTextarea) practicePasteTextarea.value = '';
        if (practiceFileInput) practiceFileInput.value = '';
        if (practiceNewTitleInput) practiceNewTitleInput.value = '';
        updatePracticeImportPreview([]);

        showToast(
          'Đã nhập thành công ' +
            importedSections.length +
            ' phần (' +
            totalItems +
            ' câu • ' +
            totalScore +
            ' điểm) từ Excel!'
        );
      });
    }

    // =========================================================================
    // XỬ LÝ NHẬP ĐỀ TỪ GOOGLE FORM CÔNG KHAI (TAB 1)
    // =========================================================================
    const modalGformImport = document.getElementById('modal-import-google-form');
    const btnOpenGformModal = document.getElementById('btn-open-import-gform-modal');
    const btnOpenGformSticky = document.getElementById('btn-open-import-gform-sticky');
    const btnCloseGformModal = document.getElementById('btn-close-gform-import');
    const btnCancelGformModal = document.getElementById('btn-cancel-gform-import');
    const gformUrlInput = document.getElementById('gform-import-url-input');
    const btnFetchGform = document.getElementById('btn-fetch-google-form');
    const gformErrorBox = document.getElementById('gform-import-error');
    const gformModeSel = document.getElementById('import-gform-mode');
    const gformTitleWrap = document.getElementById('import-gform-title-wrap');
    const gformTagWrap = document.getElementById('import-gform-tag-wrap');
    const gformTitleInput = document.getElementById('import-gform-new-title');
    const gformTagInput = document.getElementById('import-gform-new-tag');
    const gformPreviewBox = document.getElementById('gform-import-preview');
    const gformPreviewTbody = document.getElementById('gform-import-preview-tbody');
    const gformSecCountEl = document.getElementById('gform-import-sec-count');
    const gformQCountEl = document.getElementById('gform-import-q-count');
    const gformScoreCountEl = document.getElementById('gform-import-score-count');
    const gformIdentityNoteEl = document.getElementById('gform-import-identity-note');
    const btnConfirmGformImport = document.getElementById('btn-confirm-gform-import');
    let parsedGoogleFormResult = null;

    function openGformImportModal() {
      if (!modalGformImport) return;
      if (gformErrorBox) gformErrorBox.classList.remove('is-visible');
      modalGformImport.classList.add('is-open', 'is-visible');
      setTimeout(function () {
        if (gformUrlInput) gformUrlInput.focus();
      }, 60);
    }

    function closeGformImportModal() {
      if (modalGformImport) modalGformImport.classList.remove('is-open', 'is-visible');
    }

    function updateGformModeVisibility() {
      const isNew = !gformModeSel || gformModeSel.value === 'new';
      if (gformTitleWrap) gformTitleWrap.style.display = isNew ? 'block' : 'none';
      if (gformTagWrap) gformTagWrap.style.display = isNew ? 'block' : 'none';
    }

    function renderGoogleFormPreview(built) {
      parsedGoogleFormResult = built;
      if (!gformPreviewBox || !gformPreviewTbody || !btnConfirmGformImport) return;

      if (!built || !Array.isArray(built.sections) || built.sections.length === 0) {
        gformPreviewBox.style.display = 'none';
        gformPreviewTbody.innerHTML = '';
        btnConfirmGformImport.disabled = true;
        return;
      }

      gformPreviewBox.style.display = 'block';
      btnConfirmGformImport.disabled = false;
      if (gformSecCountEl) gformSecCountEl.textContent = built.sections.length + ' phần';
      if (gformQCountEl) gformQCountEl.textContent = built.totalItems + ' câu hỏi';
      if (gformScoreCountEl) gformScoreCountEl.textContent = built.totalScore + ' điểm';
      if (gformIdentityNoteEl) {
        gformIdentityNoteEl.textContent = built.skippedIdentityQuestions > 0
          ? 'Đã lược bỏ ô nhập họ tên dư thừa'
          : 'Sẵn sàng nhập';
      }

      if (gformTitleInput && !gformTitleInput.value.trim()) {
        gformTitleInput.value = built.title || 'Bài kiểm tra Google Form';
      }
      if (gformTagInput && !gformTagInput.value.trim()) {
        gformTagInput.value = built.suggestedLessonTag || 'Test 1';
      }

      gformPreviewTbody.innerHTML = built.sections.map(function (sec, idx) {
        const badge = SECTION_BADGE_MAP[sec.type] || { label: sec.type, cls: 'status-teal' };
        const d = sec.data || {};
        const itemCount = d.items ? d.items.length : 0;
        const extras = [];
        if (d.image_url) extras.push('<span class="status-badge status-pink" style="font-size:0.75rem;">Ảnh minh họa</span>');
        if (d.youtube_id) extras.push('<span class="status-badge status-yellow" style="font-size:0.75rem;">Video YouTube</span>');
        const extraHtml = extras.length > 0 ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">' + extras.join('') + '</div>' : '';

        return (
          '<tr>' +
            '<td class="tabular-nums"><strong>' + (idx + 1) + '</strong></td>' +
            '<td><span class="status-badge ' + badge.cls + '" style="font-size:0.75rem;">' + escapeHtml(badge.label) + '</span></td>' +
            '<td><strong>' + escapeHtml(sec.title) + '</strong>' + extraHtml + '</td>' +
            '<td class="tabular-nums">' + itemCount + ' câu</td>' +
            '<td style="font-size:0.75rem;color:var(--color-muted-foreground);">' + escapeHtml(summarizeImportedSection(sec)) + '</td>' +
          '</tr>'
        );
      }).join('');
    }

    async function handleFetchGoogleForm() {
      if (!gformUrlInput) return;
      const rawUrl = String(gformUrlInput.value || '').trim();
      if (gformErrorBox) gformErrorBox.classList.remove('is-visible');

      if (!window.StudySnapGoogleForm || !window.StudySnapGoogleForm.isSupportedGoogleFormUrl(rawUrl)) {
        if (gformErrorBox) {
          gformErrorBox.textContent = 'Vui lòng dán đường dẫn Google Form hợp lệ (https://docs.google.com/forms/d/e/.../viewform hoặc https://forms.gle/...).';
          gformErrorBox.classList.add('is-visible');
        }
        return;
      }

      const fetchRes = await runWithLoading(
        btnFetchGform,
        'Đang tải đề...',
        async function () {
          return await window.StudySnapStore.fetchGoogleFormFromServer(rawUrl);
        },
        {
          title: 'Đang tải & phân tích Google Form...',
          desc: 'Hệ thống đang trích xuất câu hỏi, hình ảnh và video bài nghe từ Google Form.'
        }
      );

      if (!fetchRes || !fetchRes.ok || !fetchRes.form) {
        renderGoogleFormPreview(null);
        if (gformErrorBox) {
          gformErrorBox.textContent = (fetchRes && fetchRes.error) || 'Không thể tải Google Form. Hãy kiểm tra lại đường dẫn.';
          gformErrorBox.classList.add('is-visible');
        }
        return;
      }

      if (gformTitleInput) gformTitleInput.value = '';
      if (gformTagInput) gformTagInput.value = '';
      const built = window.StudySnapGoogleForm.buildSectionsFromGoogleForm(fetchRes.form);
      if (!built || built.sections.length === 0) {
        renderGoogleFormPreview(null);
        if (gformErrorBox) {
          gformErrorBox.textContent = 'Google Form này không chứa câu hỏi nào phù hợp để nhập.';
          gformErrorBox.classList.add('is-visible');
        }
        return;
      }

      renderGoogleFormPreview(built);
      showToast('Đã phân tích ' + built.sections.length + ' phần (' + built.totalItems + ' câu hỏi) từ Google Form!');
    }

    if (btnOpenGformModal) btnOpenGformModal.addEventListener('click', openGformImportModal);
    if (btnOpenGformSticky) btnOpenGformSticky.addEventListener('click', openGformImportModal);
    if (btnCloseGformModal) btnCloseGformModal.addEventListener('click', closeGformImportModal);
    if (btnCancelGformModal) btnCancelGformModal.addEventListener('click', closeGformImportModal);
    if (modalGformImport) {
      modalGformImport.addEventListener('click', function (ev) {
        if (ev.target === modalGformImport) closeGformImportModal();
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && modalGformImport && modalGformImport.classList.contains('is-open')) {
        closeGformImportModal();
      }
    });
    if (gformModeSel) {
      updateGformModeVisibility();
      gformModeSel.addEventListener('change', updateGformModeVisibility);
    }
    if (btnFetchGform) btnFetchGform.addEventListener('click', handleFetchGoogleForm);

    if (btnConfirmGformImport) {
      btnConfirmGformImport.addEventListener('click', async function () {
        if (!parsedGoogleFormResult || !parsedGoogleFormResult.sections || parsedGoogleFormResult.sections.length === 0) return;

        const mode = (gformModeSel && gformModeSel.value) || 'new';
        const importedSections = JSON.parse(JSON.stringify(parsedGoogleFormResult.sections));
        const totalItems = parsedGoogleFormResult.totalItems;
        const totalScore = parsedGoogleFormResult.totalScore;
        const savedEx = await applyImportedSectionsToPractice(importedSections, {
          mode: mode,
          title: gformTitleInput ? gformTitleInput.value : parsedGoogleFormResult.title,
          tag: gformTagInput ? gformTagInput.value : parsedGoogleFormResult.suggestedLessonTag,
          defaultTitlePrefix: 'Bài kiểm tra Google Form #',
          triggerBtn: btnConfirmGformImport,
          loadingTitle: 'Đang nhập bài kiểm tra từ Google Form...',
          loadingDesc: 'Hệ thống đang lưu ' + importedSections.length + ' phần (' + totalItems + ' câu hỏi) cùng ảnh/video vào StudySnap.'
        });
        if (!savedEx) return;

        closeGformImportModal();
        if (gformUrlInput) gformUrlInput.value = '';
        if (gformTitleInput) gformTitleInput.value = '';
        if (gformTagInput) gformTagInput.value = '';
        renderGoogleFormPreview(null);

        showToast(
          'Đã đưa bài "' +
            savedEx.title +
            '" (' +
            importedSections.length +
            ' phần • ' +
            totalItems +
            ' câu • ' +
            totalScore +
            ' điểm) vào StudySnap!'
        );
      });
    }

    // =========================================================================
    // XỬ LÝ NHẬP BÀI TẬP TỪ FILE POWERPOINT (.PPTX) (TAB 1)
    // =========================================================================
    const modalPptxImport = document.getElementById('modal-import-pptx');
    const btnOpenPptxModal = document.getElementById('btn-open-import-pptx-modal');
    const btnOpenPptxSticky = document.getElementById('btn-open-import-pptx-sticky');
    const btnClosePptxModal = document.getElementById('btn-close-pptx-import');
    const btnCancelPptxModal = document.getElementById('btn-cancel-pptx-import');
    const pptxFileInput = document.getElementById('import-pptx-file-input');
    const pptxDropZone = document.getElementById('pptx-drop-zone');
    const pptxErrorBox = document.getElementById('pptx-import-error');
    const pptxRangeConfigEl = document.getElementById('pptx-range-config');
    const pptxFileSummaryLabel = document.getElementById('pptx-file-summary-label');
    const pptxSlideChipsEl = document.getElementById('pptx-detected-slides-chips');
    const pptxStartInp = document.getElementById('pptx-slide-start');
    const pptxEndInp = document.getElementById('pptx-slide-end');
    const btnPptxReanalyze = document.getElementById('btn-pptx-reanalyze');
    const pptxModeSel = document.getElementById('import-pptx-mode');
    const pptxTransModeSel = document.getElementById('import-pptx-translation-mode');
    const pptxTitleWrap = document.getElementById('import-pptx-title-wrap');
    const pptxTagWrap = document.getElementById('import-pptx-tag-wrap');
    const pptxTitleInp = document.getElementById('import-pptx-new-title');
    const pptxTagInp = document.getElementById('import-pptx-new-tag');
    const pptxPreviewEl = document.getElementById('pptx-import-preview');
    const pptxPreviewTbody = document.getElementById('pptx-import-preview-tbody');
    const pptxSecCountEl = document.getElementById('pptx-import-sec-count');
    const pptxQCountEl = document.getElementById('pptx-import-q-count');
    const pptxScoreCountEl = document.getElementById('pptx-import-score-count');
    const pptxStatusBadgeEl = document.getElementById('pptx-import-status-badge');
    const pptxWarningsEl = document.getElementById('pptx-import-warnings');
    const btnConfirmPptxImport = document.getElementById('btn-confirm-pptx-import');

    let loadedPptxDeck = null;
    let parsedPptxResult = null;

    function updatePptxModeVisibility() {
      const isNew = !pptxModeSel || pptxModeSel.value === 'new';
      if (pptxTitleWrap) pptxTitleWrap.style.display = isNew ? 'block' : 'none';
      if (pptxTagWrap) pptxTagWrap.style.display = isNew ? 'block' : 'none';
    }

    function openPptxImportModal() {
      if (!modalPptxImport) return;
      if (pptxErrorBox) {
        pptxErrorBox.textContent = '';
        pptxErrorBox.classList.remove('is-visible');
      }
      updatePptxModeVisibility();
      modalPptxImport.classList.add('is-open', 'is-visible');
    }

    function closePptxImportModal() {
      if (modalPptxImport) modalPptxImport.classList.remove('is-open', 'is-visible');
    }

    function renderPptxDetectedChips(deck, startSlide, endSlide) {
      if (!pptxSlideChipsEl || !deck) return;
      const roleLabelMap = {
        question: 'Đề bài',
        answer: 'Đáp án',
        summary: 'Bảng điểm'
      };
      const rangeClsMap = {
        question: 'is-question',
        answer: 'is-answer',
        summary: 'is-summary'
      };
      const allCls = deck.rangeClassified || [];
      const chips = [];
      allCls.forEach(function (c) {
        if (c.slideNumber < startSlide || c.slideNumber > endSlide) return;
        if (c.role === 'lesson') return;
        const roleTxt = roleLabelMap[c.role] || c.role;
        const cls = rangeClsMap[c.role] || '';
        chips.push(
          '<span class="pptx-slide-chip ' + cls + '" title="' + escapeHtml(c.headerSummary || '') + '">' +
            'Slide ' + c.slideNumber + ' • ' + escapeHtml(roleTxt) +
          '</span>'
        );
      });
      pptxSlideChipsEl.innerHTML = chips.length > 0
        ? chips.join('')
        : '<span class="pptx-slide-chip">Đang chọn Slide ' + startSlide + '–' + endSlide + '</span>';
    }

    function renderPptxPreview(result) {
      parsedPptxResult = result || null;
      if (!pptxPreviewEl || !pptxPreviewTbody) return;

      if (!result || !result.sections || result.sections.length === 0) {
        pptxPreviewEl.style.display = 'none';
        pptxPreviewTbody.innerHTML = '';
        if (pptxWarningsEl) {
          pptxWarningsEl.style.display = 'none';
          pptxWarningsEl.innerHTML = '';
        }
        if (btnConfirmPptxImport) btnConfirmPptxImport.disabled = true;
        return;
      }

      pptxPreviewEl.style.display = 'block';
      if (pptxSecCountEl) pptxSecCountEl.textContent = result.sections.length + ' phần';
      if (pptxQCountEl) pptxQCountEl.textContent = result.totalItems + ' câu hỏi';
      if (pptxScoreCountEl) pptxScoreCountEl.textContent = result.totalScore + ' điểm';
      if (pptxStatusBadgeEl) {
        pptxStatusBadgeEl.textContent = result.thresholds
          ? ('Tốt từ ' + result.thresholds.very_good + 'đ • Khá từ ' + result.thresholds.good + 'đ')
          : 'Sẵn sàng nhập';
      }

      pptxPreviewTbody.innerHTML = result.sections.map(function (sec, idx) {
        const badgeMeta = SECTION_BADGE_MAP[sec.type] || { label: sec.type, cls: 'status-mint' };
        const count = sec.type === 'matching'
          ? (((sec.data && sec.data.left) || []).length)
          : (((sec.data && sec.data.items) || []).length);
        let extraSummary = summarizeImportedSection(sec);
        if (sec.type === 'translation' && sec.data && sec.data.items && sec.data.items[0]) {
          extraSummary += sec.data.items[0].mode === 'manual' ? ' (Chấm tay + gợi ý)' : ' (Tự động chấm)';
        } else if (sec.type === 'multiple_choice' && sec.data && sec.data.items && sec.data.items[0]) {
          extraSummary += ' (' + ((sec.data.items[0].options || []).length) + ' lựa chọn)';
        }
        return (
          '<tr>' +
            '<td class="tabular-nums" style="font-weight:700;">' + (idx + 1) + '</td>' +
            '<td><span class="status-badge ' + badgeMeta.cls + '">' + escapeHtml(badgeMeta.label) + '</span></td>' +
            '<td style="font-weight:600;color:var(--ink);">' + escapeHtml(sec.title || '') + '</td>' +
            '<td class="tabular-nums">' + count + ' câu</td>' +
            '<td style="font-size:0.8125rem;color:var(--color-muted-foreground);">' + escapeHtml(extraSummary) + '</td>' +
          '</tr>'
        );
      }).join('');

      if (pptxWarningsEl) {
        if (result.warnings && result.warnings.length > 0) {
          pptxWarningsEl.style.display = 'block';
          pptxWarningsEl.innerHTML = result.warnings.map(function (w) {
            return '<div>• ' + escapeHtml(w) + '</div>';
          }).join('');
        } else {
          pptxWarningsEl.style.display = 'none';
          pptxWarningsEl.innerHTML = '';
        }
      }

      if (btnConfirmPptxImport) btnConfirmPptxImport.disabled = false;
    }

    function rebuildPptxFromLoadedDeck(overrideStart, overrideEnd) {
      if (!loadedPptxDeck || !window.StudySnapPptx) return;
      const slides = loadedPptxDeck.slides || [];
      const total = slides.length;
      const startSlide = Math.max(1, Math.min(total, Number(overrideStart || (pptxStartInp && pptxStartInp.value) || loadedPptxDeck.defaultStart) || 1));
      const endSlide = Math.max(startSlide, Math.min(total, Number(overrideEnd || (pptxEndInp && pptxEndInp.value) || loadedPptxDeck.defaultEnd) || total));

      if (pptxStartInp) pptxStartInp.value = String(startSlide);
      if (pptxEndInp) pptxEndInp.value = String(endSlide);

      const selectedSlides = slides.filter(function (sl) {
        return sl.slideNumber >= startSlide && sl.slideNumber <= endSlide;
      });
      const translationMode = (pptxTransModeSel && pptxTransModeSel.value) === 'exact' ? 'exact' : 'manual';
      const built = window.StudySnapPptx.buildSectionsFromSlides(selectedSlides, {
        translationMode: translationMode
      });

      renderPptxDetectedChips(loadedPptxDeck, startSlide, endSlide);

      if (!built.sections || built.sections.length === 0) {
        renderPptxPreview(null);
        if (pptxErrorBox) {
          pptxErrorBox.textContent = 'Không tìm thấy phần bài luyện tập nào trong khoảng Slide ' + startSlide + '–' + endSlide + '. Hãy thử mở rộng khoảng slide.';
          pptxErrorBox.classList.add('is-visible');
        }
        return;
      }

      if (pptxErrorBox) {
        pptxErrorBox.textContent = '';
        pptxErrorBox.classList.remove('is-visible');
      }
      renderPptxPreview({
        sections: built.sections,
        totalItems: built.totalItems,
        totalScore: built.totalScore,
        thresholds: built.thresholds,
        warnings: built.warnings
      });
    }

    async function handlePptxFileSelected(file) {
      if (!file) return;
      if (!window.StudySnapPptx) {
        if (pptxErrorBox) {
          pptxErrorBox.textContent = 'Chưa nạp được module đọc file PowerPoint (pptx_import.js). Vui lòng tải lại trang.';
          pptxErrorBox.classList.add('is-visible');
        }
        return;
      }
      const lowerName = String(file.name || '').toLowerCase();
      if (!lowerName.endsWith('.pptx')) {
        if (pptxErrorBox) {
          pptxErrorBox.textContent = 'Định dạng chưa hỗ trợ: chỉ hỗ trợ file .pptx. Nếu bạn đang dùng .ppt cũ, hãy mở bằng PowerPoint và chọn Save As -> PowerPoint Presentation (.pptx).';
          pptxErrorBox.classList.add('is-visible');
        }
        return;
      }

      if (pptxErrorBox) {
        pptxErrorBox.textContent = '';
        pptxErrorBox.classList.remove('is-visible');
      }

      try {
        const buffer = await file.arrayBuffer();
        const translationMode = (pptxTransModeSel && pptxTransModeSel.value) === 'exact' ? 'exact' : 'manual';
        const res = await window.StudySnapPptx.parsePptxArrayBuffer(buffer, {
          fileName: file.name,
          translationMode: translationMode
        });

        loadedPptxDeck = {
          fileName: file.name,
          slides: res.slides,
          meta: res.meta,
          defaultStart: res.startSlide,
          defaultEnd: res.endSlide,
          rangeClassified: res.slides.map(window.StudySnapPptx.classifySlide)
        };

        if (pptxRangeConfigEl) pptxRangeConfigEl.style.display = 'block';
        if (pptxFileSummaryLabel) {
          pptxFileSummaryLabel.textContent =
            file.name + ' (' + res.totalSlides + ' slide — tự nhận diện bài tập: Slide ' + res.startSlide + '–' + res.endSlide + ')';
        }
        if (pptxStartInp) {
          pptxStartInp.max = String(res.totalSlides);
          pptxStartInp.value = String(res.startSlide);
        }
        if (pptxEndInp) {
          pptxEndInp.max = String(res.totalSlides);
          pptxEndInp.value = String(res.endSlide);
        }
        if (pptxTitleInp && res.meta && res.meta.suggestedTitle) {
          pptxTitleInp.value = res.meta.suggestedTitle;
        }
        if (pptxTagInp && res.meta && res.meta.lessonTag) {
          pptxTagInp.value = res.meta.lessonTag;
        }

        renderPptxDetectedChips(loadedPptxDeck, res.startSlide, res.endSlide);
        if (!res.sections || res.sections.length === 0) {
          renderPptxPreview(null);
          if (pptxErrorBox) {
            pptxErrorBox.textContent = 'Không tìm thấy đoạn "Luyện tập cuối bài" ở các slide đã chọn. Hãy điều chỉnh lại Từ slide / Đến slide rồi bấm "Phân tích lại khoảng slide".';
            pptxErrorBox.classList.add('is-visible');
          }
          return;
        }

        renderPptxPreview(res);
        showToast('Đã đọc tệp .pptx và bóc tách ' + res.sections.length + ' phần (' + res.totalItems + ' câu hỏi)!');
      } catch (err) {
        loadedPptxDeck = null;
        renderPptxPreview(null);
        if (pptxRangeConfigEl) pptxRangeConfigEl.style.display = 'none';
        if (pptxErrorBox) {
          pptxErrorBox.textContent = (err && err.message) || 'Không thể đọc tệp .pptx này.';
          pptxErrorBox.classList.add('is-visible');
        }
      }
    }

    if (btnOpenPptxModal) btnOpenPptxModal.addEventListener('click', openPptxImportModal);
    if (btnOpenPptxSticky) btnOpenPptxSticky.addEventListener('click', openPptxImportModal);
    if (btnClosePptxModal) btnClosePptxModal.addEventListener('click', closePptxImportModal);
    if (btnCancelPptxModal) btnCancelPptxModal.addEventListener('click', closePptxImportModal);
    if (modalPptxImport) {
      modalPptxImport.addEventListener('click', function (ev) {
        if (ev.target === modalPptxImport) closePptxImportModal();
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && modalPptxImport && modalPptxImport.classList.contains('is-open')) {
        closePptxImportModal();
      }
    });
    if (pptxModeSel) {
      updatePptxModeVisibility();
      pptxModeSel.addEventListener('change', updatePptxModeVisibility);
    }
    if (pptxTransModeSel) {
      pptxTransModeSel.addEventListener('change', function () {
        if (loadedPptxDeck) rebuildPptxFromLoadedDeck();
      });
    }
    if (btnPptxReanalyze) {
      btnPptxReanalyze.addEventListener('click', function () {
        rebuildPptxFromLoadedDeck();
      });
    }
    if (pptxFileInput) {
      pptxFileInput.addEventListener('change', function (ev) {
        const f = ev.target.files && ev.target.files[0];
        if (f) return handlePptxFileSelected(f);
      });
    }
    if (pptxDropZone) {
      pptxDropZone.addEventListener('click', function () {
        if (pptxFileInput) pptxFileInput.click();
      });
      pptxDropZone.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          if (pptxFileInput) pptxFileInput.click();
        }
      });
      pptxDropZone.addEventListener('dragover', function (ev) {
        ev.preventDefault();
        pptxDropZone.classList.add('is-dragover');
      });
      pptxDropZone.addEventListener('dragleave', function () {
        pptxDropZone.classList.remove('is-dragover');
      });
      pptxDropZone.addEventListener('drop', function (ev) {
        ev.preventDefault();
        pptxDropZone.classList.remove('is-dragover');
        const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
        if (f) return handlePptxFileSelected(f);
      });
    }

    if (btnConfirmPptxImport) {
      btnConfirmPptxImport.addEventListener('click', async function () {
        if (!parsedPptxResult || !parsedPptxResult.sections || parsedPptxResult.sections.length === 0) return;

        const mode = (pptxModeSel && pptxModeSel.value) || 'new';
        const importedSections = JSON.parse(JSON.stringify(parsedPptxResult.sections));
        const totalItems = parsedPptxResult.totalItems;
        const totalScore = parsedPptxResult.totalScore;
        const savedEx = await applyImportedSectionsToPractice(importedSections, {
          mode: mode,
          title: pptxTitleInp ? pptxTitleInp.value : '',
          tag: pptxTagInp ? pptxTagInp.value : '',
          thresholds: parsedPptxResult.thresholds || null,
          defaultTitlePrefix: 'Bài luyện tập từ PPTX #',
          triggerBtn: btnConfirmPptxImport,
          loadingTitle: 'Đang nhập bài luyện tập từ PowerPoint...',
          loadingDesc: 'Hệ thống đang lưu ' + importedSections.length + ' phần (' + totalItems + ' câu • ' + totalScore + ' điểm) vào StudySnap.'
        });
        if (!savedEx) return;

        closePptxImportModal();
        loadedPptxDeck = null;
        if (pptxFileInput) pptxFileInput.value = '';
        if (pptxTitleInp) pptxTitleInp.value = '';
        if (pptxTagInp) pptxTagInp.value = '';
        if (pptxRangeConfigEl) pptxRangeConfigEl.style.display = 'none';
        renderPptxPreview(null);

        showToast(
          'Đã tạo bài "' +
            savedEx.title +
            '" (' +
            importedSections.length +
            ' phần • ' +
            totalItems +
            ' câu • ' +
            totalScore +
            ' điểm) từ PowerPoint!'
        );
      });
    }

    // Bộ lọc & sắp xếp Bảng tổng hợp BVN
    document.querySelectorAll('[data-matrix-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ui.matrixFilter = btn.getAttribute('data-matrix-filter');
        document.querySelectorAll('[data-matrix-filter]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        renderProgressMatrix();
      });
    });

    const bvnMatrixSessionEl = document.getElementById('bvn-matrix-session-filter');
    if (bvnMatrixSessionEl) {
      bvnMatrixSessionEl.addEventListener('change', function () {
        ui.matrixSessionFilter = bvnMatrixSessionEl.value || 'all';
        renderProgressMatrix();
      });
    }

    const bvnSortEl = document.getElementById('bvn-matrix-sort');
    if (bvnSortEl) {
      bvnSortEl.addEventListener('change', function () {
        ui.matrixSort = bvnSortEl.value || 'default';
        renderProgressMatrix();
      });
    }

    const bvnMatrixThead = document.getElementById('matrix-thead');
    if (bvnMatrixThead) {
      bvnMatrixThead.addEventListener('click', function (ev) {
        const sortBtn = ev.target && ev.target.closest ? ev.target.closest('[data-bvn-sort-col]') : null;
        if (!sortBtn) return;
        const colKey = sortBtn.getAttribute('data-bvn-sort-col');
        if (!colKey) return;
        ui.matrixSort = getNextMatrixSortKey(ui.matrixSort, colKey);
        renderProgressMatrix();
      });
    }

    // Modal Xác nhận Xóa Học Sinh
    const modalDeleteStudent = document.getElementById('modal-delete-student-confirm');
    const deleteStudentSummary = document.getElementById('delete-student-target-summary');
    const btnCloseDeleteStudent = document.getElementById('btn-close-delete-student-modal');
    const btnCancelDeleteStudent = document.getElementById('btn-cancel-delete-student-modal');
    const btnConfirmDeleteStudent = document.getElementById('btn-confirm-delete-student');
    let pendingDeleteStudentId = null;
    let isDeletingStudent = false;

    function openDeleteStudentModal(st) {
      if (!modalDeleteStudent || !st) return;
      pendingDeleteStudentId = st.student_id;

      if (deleteStudentSummary) {
        const subCount = (state.submissions || []).filter(function (s) {
          const mType = String(s.media_type || '').trim().toLowerCase();
          return (
            String(s.student_id || '').trim() === String(st.student_id || '').trim() &&
            mType !== 'vocab' &&
            mType !== 'vocab_log'
          );
        }).length;
        const pracCount = (state.practiceSubmissions || []).filter(function (ps) {
          return String(ps.student_id || '').trim() === String(st.student_id || '').trim();
        }).length;
        const uname = st.username || String(st.student_id || '').toLowerCase();

        deleteStudentSummary.innerHTML =
          '<span class="student-avatar">' + escapeHtml(st.avatar_initials || window.StudySnapStore.getInitials(st.full_name)) + '</span>' +
          '<div style="min-width: 0; flex: 1;">' +
            '<div style="font-weight: 800; color: var(--color-foreground); display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">' +
              '<span>' + escapeHtml(st.full_name) + ' (' + escapeHtml(st.student_id) + ')</span>' +
              '<span class="status-badge status-submitted" style="font-size: 0.75rem;">' + escapeHtml(st.class_name || 'Chưa xếp lớp') + '</span>' +
            '</div>' +
            '<div class="tabular-nums" style="font-size: 0.8125rem; color: var(--color-muted-foreground); margin-top: 4px;">' +
              'Tên đăng nhập: <strong>' + escapeHtml(uname) + '</strong> • ' +
              subCount + ' bài nộp BVN • ' + pracCount + ' bài luyện tập cuối buổi' +
            '</div>' +
          '</div>';
      }

      modalDeleteStudent.classList.add('is-open', 'is-visible');
      if (btnCancelDeleteStudent) btnCancelDeleteStudent.focus();
    }

    function closeDeleteStudentModal(force) {
      if (isDeletingStudent && !force) return;
      pendingDeleteStudentId = null;
      if (modalDeleteStudent) {
        modalDeleteStudent.classList.remove('is-open', 'is-visible');
      }
    }

    if (btnCloseDeleteStudent) {
      btnCloseDeleteStudent.addEventListener('click', function () {
        closeDeleteStudentModal(false);
      });
    }
    if (btnCancelDeleteStudent) {
      btnCancelDeleteStudent.addEventListener('click', function () {
        closeDeleteStudentModal(false);
      });
    }
    if (modalDeleteStudent) {
      modalDeleteStudent.addEventListener('click', function (ev) {
        if (ev.target === modalDeleteStudent) closeDeleteStudentModal(false);
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && modalDeleteStudent && modalDeleteStudent.classList.contains('is-open')) {
        closeDeleteStudentModal(false);
      }
    });
    if (btnConfirmDeleteStudent) {
      btnConfirmDeleteStudent.addEventListener('click', async function () {
        if (isDeletingStudent || !pendingDeleteStudentId) return;
        const targetStudent = findStudent(pendingDeleteStudentId);
        if (!targetStudent) {
          closeDeleteStudentModal(true);
          renderAll();
          return;
        }

        isDeletingStudent = true;
        if (btnCancelDeleteStudent) btnCancelDeleteStudent.disabled = true;
        if (btnCloseDeleteStudent) btnCloseDeleteStudent.disabled = true;
        window.StudySnapAudio.pauseAll();

        let deleteRes = null;
        try {
          deleteRes = await runWithLoading(
            btnConfirmDeleteStudent,
            'Đang xóa học sinh...',
            async function () {
              return await window.StudySnapStore.deleteStudentAccount(state, targetStudent.student_id);
            }
          );
        } finally {
          isDeletingStudent = false;
          if (btnCancelDeleteStudent) btnCancelDeleteStudent.disabled = false;
          if (btnCloseDeleteStudent) btnCloseDeleteStudent.disabled = false;
        }

        if (!deleteRes || !deleteRes.ok) {
          showToast('Không thể kết nối máy chủ để xóa học sinh. Vui lòng thử lại!');
          return;
        }

        if (String(ui.gradingStudentId || '') === String(targetStudent.student_id || '')) {
          ui.gradingStudentId = state.students[0] ? state.students[0].student_id : '';
          ui.teacherDraftVoice = null;
        }
        if (
          ui.activeGradingSubId &&
          !(state.practiceSubmissions || []).some(function (ps) {
            return ps.submission_id === ui.activeGradingSubId;
          })
        ) {
          ui.activeGradingSubId = null;
        }

        sessionIssuedPasswords.delete(targetStudent.student_id);
        visibleStudentPasswordIds.delete(targetStudent.student_id);
        closeDeleteStudentModal(true);
        renderAll();
        showToast('Đã chuyển học sinh ' + targetStudent.full_name + ' (' + targetStudent.student_id + ') vào Kho lưu trữ!');
      });
    }

    // Event delegation
    document.body.addEventListener('click', async function (ev) {
      const playStudentBtn = ev.target.closest('[data-play-student]');
      if (playStudentBtn) {
        const subId = playStudentBtn.getAttribute('data-play-student');
        const sub = state.submissions.find(function (s) { return s.submission_id === subId; });
        if (sub) {
          const st = findStudent(sub.student_id);
          window.StudySnapAudio.playMediaOrDemo(
            sub.media_url,
            '老师好！我是越南留学生，我每天都很努力学习汉语。',
            'zh-CN'
          );
          showToast('Đang phát bài làm của học sinh ' + (st ? st.full_name : '') + '...');
        }
        return;
      }

      const playTeacherBtn = ev.target.closest('[data-play-teacher-voice]');
      if (playTeacherBtn) {
        const subId = playTeacherBtn.getAttribute('data-play-teacher-voice');
        const sub = state.submissions.find(function (s) { return s.submission_id === subId; });
        if (sub && isRealTeacherVoiceUrl(sub.teacher_voice_url)) {
          window.StudySnapAudio.playMediaOrDemo(sub.teacher_voice_url, '', 'vi-VN');
          showToast('Đang phát phản hồi Voice của giáo viên...');
        } else {
          showToast('Chưa có bản thu giọng nói thật của giáo viên.');
        }
        return;
      }

      const openGradeFromMediaKey = function (gradeKey) {
        if (!gradeKey) return null;
        return function () {
          const parts = gradeKey.split(':');
          ui.gradingAssignmentId = parts[0];
          ui.gradingStudentId = parts[1];
          const pickedAsg = findAssignment(parts[0]);
          if (pickedAsg) ui.gradingPanelSession = (pickedAsg.session_tag || 'Buổi 1').trim();
          resetGradingDraftInputs();
          renderGradingPanel();
          const panel = document.getElementById('teacher-grading-panel');
          if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
      };

      const videoCompactBtn = ev.target.closest('[data-video-compact-open]');
      if (videoCompactBtn && typeof window.StudySnapAudio.openVideoModal === 'function') {
        ev.stopPropagation();
        const gradeKey = videoCompactBtn.getAttribute('data-video-grade-key') || '';
        window.StudySnapAudio.openVideoModal({
          url: videoCompactBtn.getAttribute('data-video-url') || '',
          label: videoCompactBtn.getAttribute('data-video-label') || 'Video BVN học sinh',
          duration: videoCompactBtn.getAttribute('data-video-duration') || '01:15',
          mimeType: videoCompactBtn.getAttribute('data-video-mime') || 'video/mp4',
          onGrade: openGradeFromMediaKey(gradeKey)
        });
        return;
      }

      const imageCompactBtn = ev.target.closest('[data-image-compact-open]');
      if (imageCompactBtn && typeof window.StudySnapAudio.openImageModal === 'function') {
        ev.stopPropagation();
        let urls = [];
        try {
          urls = JSON.parse(imageCompactBtn.getAttribute('data-image-urls') || '[]');
        } catch (e) {}
        const gradeKey = imageCompactBtn.getAttribute('data-image-grade-key') || '';
        window.StudySnapAudio.openImageModal({
          urls: urls,
          index: 0,
          label: imageCompactBtn.getAttribute('data-image-label') || 'Ảnh BVN học sinh',
          onGrade: openGradeFromMediaKey(gradeKey)
        });
        return;
      }

      const imageModalBtn = ev.target.closest('[data-image-modal-open]');
      if (imageModalBtn && typeof window.StudySnapAudio.openImageModal === 'function') {
        ev.stopPropagation();
        let urls = [];
        try {
          urls = JSON.parse(imageModalBtn.getAttribute('data-image-urls') || '[]');
        } catch (e) {}
        const idx = parseInt(imageModalBtn.getAttribute('data-image-index') || '0', 10) || 0;
        const gradeKey = imageModalBtn.getAttribute('data-image-grade-key') || '';
        window.StudySnapAudio.openImageModal({
          urls: urls,
          index: idx,
          label: imageModalBtn.getAttribute('data-image-label') || 'Ảnh BVN học sinh',
          onGrade: openGradeFromMediaKey(gradeKey)
        });
        return;
      }

      const gradeBtn = ev.target.closest('[data-select-grade]');
      if (gradeBtn) {
        const parts = gradeBtn.getAttribute('data-select-grade').split(':');
        ui.gradingAssignmentId = parts[0];
        ui.gradingStudentId = parts[1];
        const pickedAsg = findAssignment(parts[0]);
        if (pickedAsg) ui.gradingPanelSession = (pickedAsg.session_tag || 'Buổi 1').trim();
        resetGradingDraftInputs();
        renderGradingPanel();
        const panel = document.getElementById('teacher-grading-panel');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      const togglePwdBtn = ev.target.closest('[data-toggle-password]');
      if (togglePwdBtn) {
        const stId = togglePwdBtn.getAttribute('data-toggle-password');
        const st = findStudent(stId);
        if (!st) return;

        if (visibleStudentPasswordIds.has(st.student_id) && sessionIssuedPasswords.has(st.student_id)) {
          visibleStudentPasswordIds.delete(st.student_id);
          renderStudentAccountsTab();
          return;
        }

        if (sessionIssuedPasswords.has(st.student_id)) {
          visibleStudentPasswordIds.add(st.student_id);
          renderStudentAccountsTab();
          return;
        }

        let revealRes = null;
        await runWithLoading(togglePwdBtn, 'Đang lấy...', async function () {
          revealRes = await window.StudySnapStore.revealStudentPassword(state, st.student_id);
        });

        if (!revealRes || !revealRes.ok) {
          showToast((revealRes && revealRes.error) || 'Không thể lấy mật khẩu lúc này. Vui lòng thử lại!');
          return;
        }

        if (revealRes.password) {
          sessionIssuedPasswords.set(st.student_id, String(revealRes.password));
          visibleStudentPasswordIds.add(st.student_id);
          st.has_viewable_password = true;
          renderStudentAccountsTab();
          showToast('Đã hiển thị mật khẩu của ' + st.full_name + '.');
        } else {
          st.has_viewable_password = false;
          visibleStudentPasswordIds.delete(st.student_id);
          renderStudentAccountsTab();
          showToast(
            'Tài khoản "' + (st.username || st.student_id) + '" tạo trước khi bật tính năng xem mật khẩu. Hãy bấm "Đổi mật khẩu" để cấp mới (hoặc sau khi học sinh đăng nhập hệ thống sẽ tự lưu).'
          );
        }
        return;
      }

      const copyBtn = ev.target.closest('[data-copy-credentials]');
      if (copyBtn) {
        const parts = copyBtn.getAttribute('data-copy-credentials').split('|');
        let stuIdKey = '';
        let fullNameTxt = '';
        let unameTxt = '';
        if (parts.length >= 3) {
          stuIdKey = parts[0];
          fullNameTxt = parts[1];
          unameTxt = parts[2];
        } else {
          fullNameTxt = parts[0] || '';
          unameTxt = parts[1] || '';
        }

        let issuedPwd = sessionIssuedPasswords.get(stuIdKey) || '';
        const stObj = stuIdKey ? findStudent(stuIdKey) : null;
        if (!issuedPwd && stuIdKey) {
          let revealRes = null;
          await runWithLoading(copyBtn, 'Đang lấy...', async function () {
            revealRes = await window.StudySnapStore.revealStudentPassword(state, stuIdKey);
          });
          if (revealRes && revealRes.ok && revealRes.password) {
            issuedPwd = String(revealRes.password);
            sessionIssuedPasswords.set(stuIdKey, issuedPwd);
            if (stObj) stObj.has_viewable_password = true;
          } else if (revealRes && revealRes.ok && !revealRes.password) {
            if (stObj) stObj.has_viewable_password = false;
            renderStudentAccountsTab();
          }
        }

        const copyText = issuedPwd
          ? ('Tài khoản StudySnap của ' + fullNameTxt + ' — Tên đăng nhập: ' + unameTxt + ' | Mật khẩu: ' + issuedPwd)
          : ('Tài khoản StudySnap của ' + fullNameTxt + ' — Tên đăng nhập: ' + unameTxt + ' (tài khoản tạo trước bản cập nhật nên chưa lưu mật khẩu cũ; vui lòng bấm Đổi mật khẩu để cấp mới)');
        const copiedOk = await copyTextWithFallback(copyText);
        if (!copiedOk && issuedPwd && stuIdKey) {
          visibleStudentPasswordIds.add(stuIdKey);
          renderStudentAccountsTab();
        }
        showToast(copiedOk ? ('Đã sao chép: ' + copyText) : copyText);
        return;
      }

      const resetPwdBtn = ev.target.closest('[data-reset-password]');
      if (resetPwdBtn) {
        const stId = resetPwdBtn.getAttribute('data-reset-password');
        const st = findStudent(stId);
        if (!st) return;
        const suggestedPwd = generateRandomPassword();
        const newPwd = window.prompt('Nhập mật khẩu mới (tối thiểu 6 ký tự) cho học sinh ' + st.full_name + ':', suggestedPwd);
        if (newPwd && newPwd.trim()) {
          const cleanPwd = newPwd.trim();
          if (cleanPwd.length < 6) {
            showToast('Mật khẩu mới phải có ít nhất 6 ký tự.');
            return;
          }
          let resetRes = null;
          await runWithLoading(resetPwdBtn, 'Đang cập nhật...', async function () {
            resetRes = await window.StudySnapStore.syncPostToGas(state, {
              action: 'resetStudentPassword',
              student_id: st.student_id,
              new_password: cleanPwd
            });
          });
          if (resetRes && resetRes.ok === false) {
            showToast(resetRes.error || 'Không thể cập nhật mật khẩu lúc này.');
            return;
          }
          const finalPwd = (resetRes && resetRes.student && resetRes.student.password) || cleanPwd;
          sessionIssuedPasswords.set(st.student_id, String(finalPwd));
          visibleStudentPasswordIds.add(st.student_id);
          st.has_viewable_password = true;
          renderStudentAccountsTab();
          showToast('Đã cập nhật mật khẩu mới cho ' + st.full_name + ': ' + finalPwd);
        }
        return;
      }

      // Mở hộp thoại xác nhận xóa học sinh
      const deleteStudentBtn = ev.target.closest('[data-delete-student]');
      if (deleteStudentBtn) {
        const stId = deleteStudentBtn.getAttribute('data-delete-student');
        const st = findStudent(stId);
        if (!st) return;
        openDeleteStudentModal(st);
        return;
      }

      // Lọc danh sách học sinh theo lớp từ thẻ lớp học
      const filterClassBtn = ev.target.closest('[data-filter-class-students]');
      if (filterClassBtn) {
        const clsName = filterClassBtn.getAttribute('data-filter-class-students');
        ui.studentAccountsClassFilter = clsName;
        renderStudentAccountsTab();
        const listEl = document.getElementById('student-accounts-list');
        if (listEl) listEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }

      // Xóa lớp học
      const deleteClassBtn = ev.target.closest('[data-delete-class-name]');
      if (deleteClassBtn) {
        const clsName = deleteClassBtn.getAttribute('data-delete-class-name');
        const studentsInClass = (state.students || []).filter(function (s) {
          return (s.class_name || '').trim().toLowerCase() === clsName.trim().toLowerCase();
        });
        if (studentsInClass.length > 0) {
          const confirmDel = window.confirm(
            'Lớp "' + clsName + '" hiện đang có ' + studentsInClass.length + ' học sinh!\n\n' +
            'Chuyển lớp này vào Kho lưu trữ? (Các học sinh tạm thời chuyển thành "Chưa xếp lớp" và sẽ tự động trở lại lớp nếu cô khôi phục)'
          );
          if (!confirmDel) return;
          studentsInClass.forEach(function (s) { s.class_name = 'Chưa xếp lớp'; });
        }
        state.classes = (state.classes || []).filter(function (c) {
          return c.class_name.trim().toLowerCase() !== clsName.trim().toLowerCase();
        });
        window.StudySnapStore.saveState(state);
        await runWithLoading(deleteClassBtn, 'Đang lưu trữ lớp...', async function () {
          await window.StudySnapStore.syncPostToGas(state, {
            action: 'deleteClass',
            class_name: clsName
          });
        });
        if (ui.studentAccountsClassFilter === clsName) ui.studentAccountsClassFilter = 'all';
        renderAll();
        showToast('Đã chuyển lớp học "' + clsName + '" vào Kho lưu trữ!');
        return;
      }

      // Đổi lớp cho học sinh
      const changeClassBtn = ev.target.closest('[data-change-student-class]');
      if (changeClassBtn) {
        const stId = changeClassBtn.getAttribute('data-change-student-class');
        const st = findStudent(stId);
        if (!st) return;
        const available = getAvailableClasses();
        if (available.length === 0) {
          showToast('Chưa có lớp học nào. Hãy tạo lớp học mới trước!');
          return;
        }
        const classListStr = available.map(function (c, idx) { return (idx + 1) + '. ' + c; }).join('\n');
        const chosen = window.prompt(
          'Chọn lớp học mới cho học sinh ' + st.full_name + ':\n\n' +
          classListStr + '\n\n' +
          'Nhập số thứ tự hoặc tên lớp mới:',
          st.class_name || available[0]
        );
        if (chosen && chosen.trim()) {
          let targetClass = chosen.trim();
          const num = parseInt(targetClass, 10);
          if (!isNaN(num) && num >= 1 && num <= available.length) {
            targetClass = available[num - 1];
          }
          st.class_name = targetClass;
          if (
            targetClass !== 'Chưa xếp lớp' &&
            Array.isArray(state.classes) &&
            !state.classes.some(function (c) { return String(c.class_name || '').toLowerCase() === targetClass.toLowerCase(); })
          ) {
            state.classes.push({
              class_id: 'CLS_' + Date.now(),
              class_name: targetClass,
              created_at: new Date().toLocaleDateString('vi-VN')
            });
          }
          window.StudySnapStore.saveState(state);
          await runWithLoading(changeClassBtn, 'Đang đổi lớp...', async function () {
            await window.StudySnapStore.syncPostToGas(state, {
              action: 'changeStudentClass',
              student_id: st.student_id,
              class_name: targetClass
            });
          });
          renderAll();
          showToast('Đã chuyển học sinh ' + st.full_name + ' sang ' + targetClass + '!');
        }
        return;
      }

      // Nút chèn nhanh dấu thanh điệu Pinyin
      const toneBtn = ev.target.closest('[data-insert-tone]');
      if (toneBtn) {
        const toneChar = toneBtn.getAttribute('data-insert-tone');
        const ipaInput = document.getElementById('new-vocab-ipa');
        if (ipaInput && toneChar) {
          const start = ipaInput.selectionStart || ipaInput.value.length;
          const end = ipaInput.selectionEnd || ipaInput.value.length;
          const text = ipaInput.value;
          ipaInput.value = text.substring(0, start) + toneChar + text.substring(end);
          ipaInput.focus();
          const newPos = start + toneChar.length;
          ipaInput.setSelectionRange(newPos, newPos);
        }
        return;
      }

      // Bộ lọc từ vựng trong Tab 3
      const vocabFilterBtn = ev.target.closest('[data-teacher-vocab-filter]');
      if (vocabFilterBtn) {
        ui.vocabFilter = vocabFilterBtn.getAttribute('data-teacher-vocab-filter') || 'all';
        document.querySelectorAll('[data-teacher-vocab-filter]').forEach(function (b) {
          b.classList.toggle('is-active', b === vocabFilterBtn);
        });
        renderTeacherVocabTable();
        return;
      }

      // Chuyển sang sửa đề bài tập luyện tập đồng bộ từ Tab 3
      const editPracticeBtn = ev.target.closest('#btn-synced-edit-practice');
      if (editPracticeBtn) {
        const exId = editPracticeBtn.getAttribute('data-ex-id');
        if (ui.activeTab === 'practice') {
          flushDirtyPracticeBeforeSwitch(getActivePracticeExercise());
        }
        ui.selectedPracticeExId = exId;
        ensurePracticeFilterIncludesExercise(exId);
        switchTeacherTab('practice');
        renderTeacherPracticeTab();
        return;
      }

      // Mở modal giao đề bài tập luyện tập đồng bộ từ Tab 3 hoặc thanh trạng thái giao đề
      const assignPracticeBtn = ev.target.closest('#btn-synced-assign-practice, #btn-delivery-bar-reassign');
      if (assignPracticeBtn) {
        const exId = assignPracticeBtn.getAttribute('data-ex-id');
        const ex = (state.practiceExercises || []).find(function (e) { return e.exercise_id === exId; });
        if (ex) openAssignPracticeModal(ex);
        return;
      }

      // Tạo nhanh đề bài tập luyện tập cho bài học từ Tab 3
      const createPracticeBtn = ev.target.closest('#btn-synced-create-practice');
      if (createPracticeBtn) {
        const tag = createPracticeBtn.getAttribute('data-lesson-tag') || 'Bài 1';
        const title = createPracticeBtn.getAttribute('data-lesson-title') || ('Bài tập luyện tập ' + tag);
        const newEx = {
          exercise_id: 'EX_' + Date.now(),
          title: 'Bài luyện tập cuối buổi — ' + title,
          lesson_tag: tag,
          total_score: 0,
          thresholds: { very_good: 31, good: 25 },
          sections: []
        };
        if (!Array.isArray(state.practiceExercises)) state.practiceExercises = [];
        state.practiceExercises.push(newEx);
        ui.selectedPracticeExId = newEx.exercise_id;
        ensurePracticeFilterIncludesExercise(newEx.exercise_id);
        await runWithLoading(createPracticeBtn, 'Đang tạo đề...', async function () {
          await window.StudySnapStore.savePracticeExercise(state, newEx);
        });
        clearPracticeExerciseDirty(newEx.exercise_id);
        switchTeacherTab('practice');
        renderTeacherPracticeTab();
        showToast('Đã khởi tạo đề mới cho ' + tag + '! Hãy bấm chọn dạng bài bên dưới để soạn câu hỏi.');
        return;
      }

      // Nút nhảy nhanh sang Tab 4 từ thông báo Tab 3
      const jumpPracticeBtn = ev.target.closest('#btn-quick-jump-practice-tab');
      if (jumpPracticeBtn) {
        switchTeacherTab('practice');
        renderTeacherPracticeTab();
        return;
      }

      // Phát âm từ vựng tiếng Trung
      const speakVocabBtn = ev.target.closest('[data-speak-vocab]');
      if (speakVocabBtn) {
        const wordToSpeak = speakVocabBtn.getAttribute('data-speak-vocab');
        if (wordToSpeak) {
          window.StudySnapAudio.speakText(wordToSpeak, 'zh-CN');
        }
        return;
      }

      // Mở trang đăng nhập ở tab mới khi hết phiên giữa lúc đang soạn bài
      const reloginBtn = ev.target.closest('#btn-open-relogin-new-tab');
      if (reloginBtn) {
        window.open('index.html?session=expired', '_blank', 'noopener');
        return;
      }

      // Thử kiểm tra phiên và đồng bộ lại toàn bộ bản nháp chưa lưu
      const retrySyncBtn = ev.target.closest('#btn-retry-practice-sync');
      if (retrySyncBtn) {
        await runWithLoading(retrySyncBtn, 'Đang đồng bộ...', async function () {
          if (
            window.StudySnapAuth &&
            typeof window.StudySnapAuth.isHttpRuntime === 'function' &&
            window.StudySnapAuth.isHttpRuntime() &&
            typeof window.StudySnapAuth.syncSessionFromServer === 'function'
          ) {
            const ses = await window.StudySnapAuth.syncSessionFromServer('teacher', { noRedirect: true });
            if (ses && ses.checked && (!ses.authenticated || ses.roleMismatch)) {
              showToast('Chưa có phiên Giáo viên hợp lệ. Hãy đăng nhập Giáo viên ở tab mới rồi bấm Thử lưu lại!');
              return;
            }
          }
          practiceSessionExpiredFlag = false;
          const activeEx = getActivePracticeExercise();
          if (activeEx && typeof collectExerciseFromDom === 'function') {
            collectExerciseFromDom();
          }
          const dirtyIds = Object.keys(ui.practiceDirtyMap || {}).filter(function (id) {
            return Boolean(ui.practiceDirtyMap[id]);
          });
          const targets = dirtyIds.length > 0 ? dirtyIds : (activeEx ? [activeEx.exercise_id] : []);
          let allOk = true;
          for (let i = 0; i < targets.length; i++) {
            const r = await runPracticeAutoSave(targets[i]);
            if (r && r.ok === false) allOk = false;
          }
          renderTeacherPracticeTab();
          if (allOk) {
            showToast('Đã đồng bộ lại toàn bộ bài soạn & file nghe lên máy chủ!');
          }
        });
        return;
      }

      // Nghe thử bản thu bài nghe dự phòng từ IndexedDB
      const paPlayBtn = ev.target.closest('[data-pa-play]');
      if (paPlayBtn && window.StudySnapPracticeAudioBackup) {
        const clipId = paPlayBtn.getAttribute('data-pa-play');
        const clip = window.StudySnapPracticeAudioBackup.getById(clipId);
        if (clip && clip.dataUrl && window.StudySnapAudio) {
          window.StudySnapAudio.playMediaOrDemo(clip.dataUrl, '', 'zh-CN');
          showToast('Đang phát bản thu dự phòng (' + (clip.duration || '00:30') + ')...');
        } else {
          showToast('Không tìm thấy dữ liệu bản thu trên máy.');
        }
        return;
      }

      // Khôi phục bản thu bài nghe từ IndexedDB vào đúng phần/câu hỏi và tự động lưu
      const paRestoreBtn = ev.target.closest('[data-pa-restore]');
      if (paRestoreBtn && window.StudySnapPracticeAudioBackup) {
        const rawMeta = String(paRestoreBtn.getAttribute('data-pa-restore') || '').split('|');
        const clipId = rawMeta[0] || '';
        const targetExId = rawMeta[1] || '';
        const targetKey = rawMeta[2] || '';
        const clip = window.StudySnapPracticeAudioBackup.getById(clipId);
        if (!clip || !clip.dataUrl) {
          showToast('Không tìm thấy bản thu để khôi phục.');
          return;
        }
        const targetEx = (state.practiceExercises || []).find(function (e) { return e && e.exercise_id === targetExId; }) || getActivePracticeExercise();
        if (!targetEx) return;
        if (getActivePracticeExercise() && getActivePracticeExercise().exercise_id === targetEx.exercise_id) {
          collectExerciseFromDom();
        }
        const sepIdx = targetKey.indexOf(':');
        const secId = sepIdx >= 0 ? targetKey.slice(0, sepIdx) : targetKey;
        const itemId = sepIdx >= 0 ? targetKey.slice(sepIdx + 1) : '';
        const sec = (targetEx.sections || []).find(function (s) { return s && s.section_id === secId; });
        let targetObj = sec && sec.data ? sec.data : null;
        if (itemId && targetObj && Array.isArray(targetObj.items)) {
          targetObj = targetObj.items.find(function (it) { return it && it.id === itemId; }) || null;
        }
        if (!targetObj) {
          showToast('Không tìm thấy phần câu hỏi để khôi phục file nghe.');
          return;
        }
        targetObj.audio_url = clip.dataUrl;
        targetObj.audio_duration = clip.duration || targetObj.audio_duration || '00:30';
        targetObj._audio_backup_id = clip.id;
        savePracticeDraftLocally(targetEx);
        renderTeacherPracticeTab();
        await runWithLoading(paRestoreBtn, 'Đang khôi phục...', async function () {
          await runPracticeAutoSave(targetEx.exercise_id);
        });
        renderTeacherPracticeTab();
        if (!practiceSessionExpiredFlag && !isPracticeExerciseDirty(targetEx.exercise_id)) {
          await window.StudySnapPracticeAudioBackup.markStatus(clip.id, 'uploaded');
          showToast('Đã khôi phục và đồng bộ bản thu lên máy chủ!');
        } else {
          showToast('Đã khôi phục bản thu vào bài soạn trên máy!');
        }
        return;
      }

      // Xóa bản thu bài nghe dự phòng khỏi IndexedDB
      const paDeleteBtn = ev.target.closest('[data-pa-delete]');
      if (paDeleteBtn && window.StudySnapPracticeAudioBackup) {
        const clipId = paDeleteBtn.getAttribute('data-pa-delete');
        await window.StudySnapPracticeAudioBackup.removeTake(clipId);
        renderTeacherPracticeTab();
        showToast('Đã xóa bản thu dự phòng khỏi máy.');
        return;
      }
    });
  }

  function renderRecycleBinBadge() {
    const badgeEl = document.getElementById('recycle-bin-count-badge');
    if (!badgeEl) return;
    const count = Math.max(0, Number(state && state.recycleBinCount ? state.recycleBinCount : 0) || 0);
    badgeEl.textContent = count > 99 ? '99+' : String(count);
    badgeEl.style.display = count > 0 ? 'inline-flex' : 'none';
  }

  function renderAll() {
    renderSummaryStats();
    renderRecycleBinBadge();
    renderSessionManager();
    renderGradingPanel();
    renderProgressMatrix();
    renderStudentAccountsTab();
    renderTeacherPracticeTab();
    renderContentAndExitLogsTab();
    syncAllSearchableSelects();
  }

  if (typeof window.addEventListener === 'function') {
    window.addEventListener('beforeunload', function (ev) {
      if (typeof window.__ssBeforeSessionExpire === 'function') {
        window.__ssBeforeSessionExpire();
      }
      const dirtyMap = ui.practiceDirtyMap || {};
      const hasDirty = Object.keys(dirtyMap).some(function (id) {
        return Boolean(dirtyMap[id]);
      });
      if (hasDirty) {
        ev.preventDefault();
        ev.returnValue = '';
      }
    });
  }

  if (typeof document.addEventListener === 'function') {
    let lastVisibleSyncMs = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        const activeEx = getActivePracticeExercise();
        if (activeEx && isPracticeExerciseDirty(activeEx.exercise_id)) {
          if (ui.activeTab === 'practice' && typeof collectExerciseFromDom === 'function') {
            collectExerciseFromDom();
          }
          persistPracticeBackupToLocal(activeEx);
          runPracticeAutoSave(activeEx.exercise_id);
        }
      } else if (document.visibilityState === 'visible') {
        const now = Date.now();
        if (now - lastVisibleSyncMs < 15000) return;
        const dirtyMap = ui.practiceDirtyMap || {};
        const hasAnyDirty = Object.keys(dirtyMap).some(function (id) {
          return Boolean(dirtyMap[id]);
        });
        const hasInFlight = Object.keys(practiceAutoSaveState.inFlight || {}).some(function (id) {
          return Boolean(practiceAutoSaveState.inFlight[id]);
        });
        const isRecActive = Boolean(
          window.StudySnapAudio &&
          typeof window.StudySnapAudio.isRecordingOrProcessing === 'function' &&
          window.StudySnapAudio.isRecordingOrProcessing()
        );
        if (hasAnyDirty || hasInFlight || isRecActive) return;
        const canFetch = Boolean(
          (window.StudySnapStore && window.StudySnapStore.getGasUrl && window.StudySnapStore.getGasUrl()) ||
          (window.StudySnapAuth && typeof window.StudySnapAuth.isHttpRuntime === 'function' && window.StudySnapAuth.isHttpRuntime())
        );
        if (!canFetch || !window.StudySnapStore || typeof window.StudySnapStore.fetchBootstrapFromGas !== 'function') return;
        lastVisibleSyncMs = now;
        const prevVer = state && state.syncVersion ? String(state.syncVersion) : '';
        window.StudySnapStore.fetchBootstrapFromGas(state, { silent: true }).then(function (res) {
          if (res && res.ok && res.data && String(res.version || '') !== prevVer) {
            renderAll();
          }
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents();
    renderAll();
    if (window.StudySnapVoiceHistory && typeof window.StudySnapVoiceHistory.loadAll === 'function') {
      window.StudySnapVoiceHistory.loadAll().then(function () {
        renderTeacherVoiceHistoryPanel();
      });
    }
    if (window.StudySnapPracticeAudioBackup && typeof window.StudySnapPracticeAudioBackup.loadAll === 'function') {
      window.StudySnapPracticeAudioBackup.loadAll().then(function () {
        if (ui.activeTab === 'practice' && !(window.StudySnapAudio && typeof window.StudySnapAudio.isRecordingOrProcessing === 'function' && window.StudySnapAudio.isRecordingOrProcessing())) {
          renderTeacherPracticeTab();
        }
      });
    }
    if (
      window.StudySnapStore.getGasUrl() ||
      (window.StudySnapAuth && typeof window.StudySnapAuth.isHttpRuntime === 'function' && window.StudySnapAuth.isHttpRuntime())
    ) {
      window.StudySnapStore.fetchBootstrapFromGas(state).then(async function (remoteRes) {
        if (remoteRes && remoteRes.sessionExpired) {
          return;
        }
        if (remoteRes && remoteRes.ok && remoteRes.data) {
          const isPreview = window.StudySnapAuth && typeof window.StudySnapAuth.isPreviewAllowed === 'function'
            ? window.StudySnapAuth.isPreviewAllowed()
            : false;
          if (!isPreview && !window.StudySnapAuth.revalidateActiveSession(state)) {
            if (window.StudySnapAuth && typeof window.StudySnapAuth.handleSessionExpired === 'function') {
              window.StudySnapAuth.handleSessionExpired();
            } else {
              window.location.replace('index.html?session=expired');
            }
            return;
          }
        }
        await restorePendingPracticeBackupsOnStartup();
        renderAll();
      });
    } else {
      restorePendingPracticeBackupsOnStartup();
    }

    if (
      typeof window.setInterval === 'function' &&
      window.StudySnapAuth &&
      typeof window.StudySnapAuth.isHttpRuntime === 'function' &&
      window.StudySnapAuth.isHttpRuntime()
    ) {
      window.setInterval(function () {
        if (document.visibilityState === 'visible' && !practiceSessionExpiredFlag) {
          window.StudySnapAuth.syncSessionFromServer('teacher', { noRedirect: true }).then(function (ses) {
            if (ses && ses.checked && (!ses.authenticated || ses.roleMismatch)) {
              if (typeof window.__ssNotifySessionExpiredSilent === 'function') {
                window.__ssNotifySessionExpiredSilent();
              }
            }
          });
        }
      }, 8 * 60 * 1000);
    }
  });
})();

