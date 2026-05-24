import './LoadingWave.css';

interface LoadingWaveProps {
  isActive?: boolean;
}

export function LoadingWave({ isActive = false }: LoadingWaveProps) {
  return (
    <div className={`hu-loader ${isActive ? 'hu-loader--active' : 'hu-loader--idle'}`}>
      <div className="hu-loader__scene">
        <span className="hu-loader__ring" />
        <span className="hu-loader__ring" />
        <span className="hu-loader__ring" />

        <div className="hu-loader__unit" aria-hidden>
          <span className="hu-loader__knob hu-loader__knob--left" />
          <div className="hu-loader__bezel">
            <div className="hu-loader__screen">
              <span className="hu-loader__scan" />
              <span className="hu-loader__glyph">RU</span>
              <div className="hu-loader__eq">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
          <span className="hu-loader__knob hu-loader__knob--right" />
        </div>
      </div>

      <p className="hu-loader__status">
        {isActive ? (
          <>
            Настраиваем ГУ
            <span className="hu-loader__dots">
              <span>.</span>
              <span>.</span>
              <span>.</span>
            </span>
          </>
        ) : (
          'Готово к работе'
        )}
      </p>

      <div className="hu-loader__bar">
        <span className="hu-loader__bar-fill" />
      </div>
    </div>
  );
}
