import { ACTIONS } from './actions';

export const initialState = {
  mode: 'full',
  practiceStep: null,
  difficulty: 'normal',

  booking: {
    selectedDate: null,
    selectedTime: null,
    selectedArea: null,
    selectedSeats: [],
    seatCount: 0,
    deliveryMethod: null,
    paymentMethod: null,
  },

  seatMap: {},
  seatMapMeta: { rows: 0, cols: 0 },
  queue: { position: 0 },

  timer: { remaining: 0, isRunning: false, type: null },

  timing: {
    flowStartedAt: null,
    stepStartedAt: null,
    stepTimes: {},
  },

  botCheck: {
    visible: false,
    areaVisitCount: 0,
  },
};

const INITIAL_BOOKING = initialState.booking;

export function appReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_MODE:
      return { ...state, mode: action.payload };

    case ACTIONS.SET_DIFFICULTY:
      return { ...state, difficulty: action.payload };

    case ACTIONS.SET_PRACTICE_STEP:
      return { ...state, practiceStep: action.payload };

    case ACTIONS.INIT_STEP:
      return {
        ...state,
        mode: 'practice',
        practiceStep: action.payload.step,
        ...action.payload.presetState,
        timing: {
          flowStartedAt: Date.now(),
          stepStartedAt: Date.now(),
          stepTimes: {},
        },
      };

    case ACTIONS.RESET_FLOW:
      return {
        ...state,
        booking: { ...INITIAL_BOOKING },
        seatMap: {},
        seatMapMeta: { rows: 0, cols: 0 },
        queue: { position: 0 },
        timer: { remaining: 0, isRunning: false, type: null },
        timing: { flowStartedAt: null, stepStartedAt: null, stepTimes: {} },
        botCheck: { visible: false, areaVisitCount: 0 },
      };

    // Booking actions
    case ACTIONS.SELECT_DATE:
      return { ...state, booking: { ...state.booking, selectedDate: action.payload } };

    case ACTIONS.SELECT_TIME:
      return { ...state, booking: { ...state.booking, selectedTime: action.payload } };

    case ACTIONS.SELECT_AREA:
      return { ...state, booking: { ...state.booking, selectedArea: action.payload, selectedSeats: [], seatCount: 0 } };

    case ACTIONS.SELECT_SEAT: {
      const newSeats = [...state.booking.selectedSeats, action.payload];
      return { ...state, booking: { ...state.booking, selectedSeats: newSeats, seatCount: newSeats.length } };
    }

    case ACTIONS.DESELECT_SEAT: {
      const filtered = state.booking.selectedSeats.filter(
        (s) => s.key !== action.payload.key
      );
      return { ...state, booking: { ...state.booking, selectedSeats: filtered, seatCount: filtered.length } };
    }

    case ACTIONS.CLEAR_SEATS:
      return { ...state, booking: { ...state.booking, selectedSeats: [], seatCount: 0 } };

    case ACTIONS.SET_DELIVERY_METHOD:
      return { ...state, booking: { ...state.booking, deliveryMethod: action.payload } };

    case ACTIONS.SET_PAYMENT_METHOD:
      return { ...state, booking: { ...state.booking, paymentMethod: action.payload } };

    // Seat map
    case ACTIONS.SET_SEAT_MAP:
      return {
        ...state,
        seatMap: action.payload.seats,
        seatMapMeta: { rows: action.payload.rows, cols: action.payload.cols },
      };

    case ACTIONS.UPDATE_SEAT_STATUS:
      return {
        ...state,
        seatMap: { ...state.seatMap, [action.payload.seatId]: action.payload.status },
      };

    // Queue
    case ACTIONS.SET_QUEUE_POSITION:
      return { ...state, queue: { ...state.queue, position: action.payload } };

    // Timer
    case ACTIONS.START_TIMER:
      return {
        ...state,
        timer: { remaining: action.payload.seconds, isRunning: true, type: action.payload.timerType },
      };

    case ACTIONS.TICK_TIMER:
      if (!state.timer.isRunning || state.timer.remaining <= 0) {
        return { ...state, timer: { ...state.timer, isRunning: false } };
      }
      return { ...state, timer: { ...state.timer, remaining: state.timer.remaining - 1 } };

    case ACTIONS.STOP_TIMER:
      return { ...state, timer: { ...state.timer, isRunning: false } };

    // Timing
    case ACTIONS.START_FLOW:
      return { ...state, timing: { ...state.timing, flowStartedAt: Date.now(), stepStartedAt: Date.now(), stepTimes: {} } };

    case ACTIONS.START_STEP:
      return { ...state, timing: { ...state.timing, stepStartedAt: Date.now() } };

    case ACTIONS.RECORD_STEP_TIME:
      return {
        ...state,
        timing: {
          ...state.timing,
          stepTimes: { ...state.timing.stepTimes, [action.payload.stepName]: action.payload.ms },
        },
      };

    // Bot check
    case ACTIONS.SET_BOT_CHECK_VISIBLE:
      return { ...state, botCheck: { ...state.botCheck, visible: action.payload } };

    case ACTIONS.INCREMENT_AREA_VISITS: {
      const newCount = state.botCheck.areaVisitCount + 1;
      const shouldShow = newCount > 0 && newCount % 4 === 0;
      return { ...state, botCheck: { ...state.botCheck, areaVisitCount: newCount, visible: shouldShow } };
    }

    default:
      return state;
  }
}
