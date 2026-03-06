// Action types
export const ACTIONS = {
  SET_MODE: 'SET_MODE',
  SET_DIFFICULTY: 'SET_DIFFICULTY',
  SET_PRACTICE_STEP: 'SET_PRACTICE_STEP',
  INIT_STEP: 'INIT_STEP',
  RESET_FLOW: 'RESET_FLOW',

  // Booking
  SELECT_DATE: 'SELECT_DATE',
  SELECT_TIME: 'SELECT_TIME',
  SELECT_AREA: 'SELECT_AREA',
  SELECT_SEAT: 'SELECT_SEAT',
  DESELECT_SEAT: 'DESELECT_SEAT',
  CLEAR_SEATS: 'CLEAR_SEATS',
  SET_DELIVERY_METHOD: 'SET_DELIVERY_METHOD',
  SET_PAYMENT_METHOD: 'SET_PAYMENT_METHOD',

  // Seat map
  SET_SEAT_MAP: 'SET_SEAT_MAP',
  UPDATE_SEAT_STATUS: 'UPDATE_SEAT_STATUS',

  // Queue
  SET_QUEUE_POSITION: 'SET_QUEUE_POSITION',

  // Timer
  START_TIMER: 'START_TIMER',
  TICK_TIMER: 'TICK_TIMER',
  STOP_TIMER: 'STOP_TIMER',

  // Timing
  START_FLOW: 'START_FLOW',
  START_STEP: 'START_STEP',
  RECORD_STEP_TIME: 'RECORD_STEP_TIME',

  // Bot check
  SET_BOT_CHECK_VISIBLE: 'SET_BOT_CHECK_VISIBLE',
  INCREMENT_AREA_VISITS: 'INCREMENT_AREA_VISITS',
};

// Action creators
export const setMode = (mode) => ({ type: ACTIONS.SET_MODE, payload: mode });
export const setDifficulty = (difficulty) => ({ type: ACTIONS.SET_DIFFICULTY, payload: difficulty });
export const setPracticeStep = (step) => ({ type: ACTIONS.SET_PRACTICE_STEP, payload: step });
export const initStep = (step, presetState) => ({ type: ACTIONS.INIT_STEP, payload: { step, presetState } });
export const resetFlow = () => ({ type: ACTIONS.RESET_FLOW });

export const selectDate = (date) => ({ type: ACTIONS.SELECT_DATE, payload: date });
export const selectTime = (time) => ({ type: ACTIONS.SELECT_TIME, payload: time });
export const selectArea = (area) => ({ type: ACTIONS.SELECT_AREA, payload: area });
export const selectSeat = (seat) => ({ type: ACTIONS.SELECT_SEAT, payload: seat });
export const deselectSeat = (seat) => ({ type: ACTIONS.DESELECT_SEAT, payload: seat });
export const clearSeats = () => ({ type: ACTIONS.CLEAR_SEATS });
export const setDeliveryMethod = (method) => ({ type: ACTIONS.SET_DELIVERY_METHOD, payload: method });
export const setPaymentMethod = (method) => ({ type: ACTIONS.SET_PAYMENT_METHOD, payload: method });

export const setSeatMap = (seatMap) => ({ type: ACTIONS.SET_SEAT_MAP, payload: seatMap });
export const updateSeatStatus = (seatId, status) => ({ type: ACTIONS.UPDATE_SEAT_STATUS, payload: { seatId, status } });

export const setQueuePosition = (position) => ({ type: ACTIONS.SET_QUEUE_POSITION, payload: position });

export const startTimer = (type, seconds) => ({ type: ACTIONS.START_TIMER, payload: { timerType: type, seconds } });
export const tickTimer = () => ({ type: ACTIONS.TICK_TIMER });
export const stopTimer = () => ({ type: ACTIONS.STOP_TIMER });

export const startFlow = () => ({ type: ACTIONS.START_FLOW });
export const startStep = (stepName) => ({ type: ACTIONS.START_STEP, payload: stepName });
export const recordStepTime = (stepName, ms) => ({ type: ACTIONS.RECORD_STEP_TIME, payload: { stepName, ms } });

export const setBotCheckVisible = (visible) => ({ type: ACTIONS.SET_BOT_CHECK_VISIBLE, payload: visible });
export const incrementAreaVisits = () => ({ type: ACTIONS.INCREMENT_AREA_VISITS });
