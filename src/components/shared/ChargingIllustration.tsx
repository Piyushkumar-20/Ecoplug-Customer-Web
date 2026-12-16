import carBody from '@/assets/charging-car-body.svg';
import carRoof from '@/assets/charging-car-roof.svg';
import carWindow from '@/assets/charging-car-window.svg';
import cable from '@/assets/charging-cable.svg';
import ground from '@/assets/charging-ground.svg';
import road from '@/assets/charging-road.svg';
import station from '@/assets/charging-station.svg';
import stationIndicator from '@/assets/charging-station-indicator.svg';
import wheel from '@/assets/charging-wheel.svg';
import wheelHub from '@/assets/charging-wheel-hub.svg';

export default function ChargingIllustration() {
  return (
    <div className="ecoplug-charging-illustration" aria-hidden="true">
      <img className="ecoplug-charging-illustration__ground" src={ground} alt="" />
      <img className="ecoplug-charging-illustration__station" src={station} alt="" />
      <span className="ecoplug-charging-illustration__status-glow" />
      <img
        className="ecoplug-charging-illustration__station-indicator"
        src={stationIndicator}
        alt=""
      />
      <img className="ecoplug-charging-illustration__cable" src={cable} alt="" />
      <span className="ecoplug-charging-illustration__cable-pulse" />

      <div className="ecoplug-charging-illustration__car">
        <img className="ecoplug-charging-illustration__car-body" src={carBody} alt="" />
        <img className="ecoplug-charging-illustration__car-roof" src={carRoof} alt="" />
        <img className="ecoplug-charging-illustration__car-window" src={carWindow} alt="" />
        <img
          className="ecoplug-charging-illustration__wheel ecoplug-charging-illustration__wheel--left"
          src={wheel}
          alt=""
        />
        <img
          className="ecoplug-charging-illustration__wheel ecoplug-charging-illustration__wheel--right"
          src={wheel}
          alt=""
        />
        <img
          className="ecoplug-charging-illustration__wheel-hub ecoplug-charging-illustration__wheel-hub--left"
          src={wheelHub}
          alt=""
        />
        <img
          className="ecoplug-charging-illustration__wheel-hub ecoplug-charging-illustration__wheel-hub--right"
          src={wheelHub}
          alt=""
        />
      </div>

      <img className="ecoplug-charging-illustration__road" src={road} alt="" />
      <span className="ecoplug-charging-illustration__ground-pulse" />
    </div>
  );
}
