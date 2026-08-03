export interface BubbledPointerEventType extends PointerEvent {
  originalTarget: EventTarget | null;
}

// Necessary to enable server build (Node 14 has neither PointerEvent nor Event).
const BaseEvent =
  typeof PointerEvent !== "undefined"
    ? PointerEvent
    : typeof Event !== "undefined"
      ? Event
      : (class {
          // eslint-disable-next-line @typescript-eslint/no-useless-constructor
          constructor(_type?: string, _init?: EventInit) {}
        } as unknown as typeof Event);

export class BubbledPointerEvent extends BaseEvent {
  _originalTarget: EventTarget | null = null;

  constructor(
    type: string,
    data: PointerEvent & { originalTarget: EventTarget | null }
  ) {
    super(type, data);
    this.originalTarget = data.originalTarget;
  }

  // Necessary for Firefox
  set originalTarget(target: EventTarget | null) {
    this._originalTarget = target;
  }

  // Necessary for Firefox
  get originalTarget() {
    return this._originalTarget;
  }
}
