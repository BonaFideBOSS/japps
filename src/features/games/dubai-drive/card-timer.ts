// Time spent on the graphics card, where the browser lets us measure it.

/** From EXT_disjoint_timer_query_webgl2; missing in the browser's own types. */
interface TimerExtension {
  TIME_ELAPSED_EXT: number;
  GPU_DISJOINT_EXT: number;
}

export class CardTimer {
  /** Milliseconds of the last measured frame; null while unknown. */
  last: number | null = null;
  private ext: TimerExtension | null;
  private open: WebGLQuery | null = null;
  private waiting: WebGLQuery[] = [];

  constructor(private gl: WebGL2RenderingContext) {
    this.ext = gl.getExtension(
      "EXT_disjoint_timer_query_webgl2",
    ) as TimerExtension | null;
  }

  begin() {
    if (!this.ext || this.waiting.length > 3) return;
    this.open = this.gl.createQuery();
    if (this.open) this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, this.open);
  }

  end() {
    const { gl, ext } = this;
    if (!ext) return;
    if (this.open) {
      gl.endQuery(ext.TIME_ELAPSED_EXT);
      this.waiting.push(this.open);
      this.open = null;
    }
    const first = this.waiting[0];
    if (!first || !gl.getQueryParameter(first, gl.QUERY_RESULT_AVAILABLE))
      return;
    this.waiting.shift();
    if (!gl.getParameter(ext.GPU_DISJOINT_EXT))
      this.last = gl.getQueryParameter(first, gl.QUERY_RESULT) / 1e6;
    gl.deleteQuery(first);
  }
}
