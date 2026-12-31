import { useState } from "react";

import type {
  useCamera,
} from "../hooks/useCamera";

type ZoomControlsProps = {
  camera: ReturnType<typeof useCamera>;
  zoom: number;
  onZoom: (value: number) => void;
  disabled: boolean;
};

export default function ZoomControls({
  camera,
  zoom,
  onZoom,
  disabled,
}: ZoomControlsProps) {

  const [show, setShow] = useState(false);

  // Detect ultra-wide camera
  const ultraWideCamera = camera.devices.find(
    (device) =>
      /ultra[\s-]*wide|0[.,]5\s*[x×]/i.test(
        device.label
      ) &&
      !/front|selfie/i.test(device.label)
  );

  // Detect main rear camera
  const mainCamera = camera.devices.find(
    (device) =>
      /back|rear|environment/i.test(
        device.label
      ) &&
      !/ultra|telephoto|front|dual|triple/i.test(
        device.label
      )
  );

  // Detect telephoto camera
  const telephotoCamera = camera.devices.find(
    (device) =>
      /telephoto/i.test(device.label) &&
      !/front/i.test(device.label)
  );

  // Check hardware 0.5x support
  const supportsHalfZoom =
    camera.hardware !== null &&
    camera.hardware.min <= 0.5 &&
    camera.hardware.max >= 0.5;

  const currentDevice = camera.devices.find(
    (device) =>
      device.deviceId === camera.deviceId
  );

  const ultraWideActive =
    ultraWideCamera !== undefined &&
    ultraWideCamera.deviceId === camera.deviceId;

  // Switch to a physical camera
  async function switchLens(deviceId: string) {

    if (disabled || camera.zoomBusy) {
      return;
    }

    if (deviceId === camera.deviceId) {
      onZoom(1);
      return;
    }

    onZoom(1);

    await camera.selectDevice(deviceId);
  }

  // Open ultra-wide lens
  async function openUltraWide() {

    if (ultraWideCamera) {

      await switchLens(
        ultraWideCamera.deviceId
      );

      return;
    }

    if (supportsHalfZoom) {

      onZoom(1);

      await camera.setNativeZoom(0.5);
    }
  }

  return (

    <div className="zoom-controls">

      {/* Physical camera lenses */}

      <div className="zoom-presets">

        <button

          disabled={
            disabled ||
            camera.zoomBusy ||
            (!ultraWideCamera && !supportsHalfZoom)
          }

          aria-pressed={
            ultraWideActive ||
            (
              supportsHalfZoom &&
              Math.abs(
                camera.hardwareZoom - 0.5
              ) < 0.05
            )
          }

          onClick={() => void openUltraWide()}

        >
          0.5×
        </button>

        {mainCamera && (

          <button

            disabled={
              disabled || camera.zoomBusy
            }

            aria-pressed={
              mainCamera.deviceId ===
              camera.deviceId
            }

            onClick={() =>
              void switchLens(
                mainCamera.deviceId
              )
            }

          >
            Main
          </button>

        )}

        {telephotoCamera && (

          <button

            disabled={
              disabled || camera.zoomBusy
            }

            aria-pressed={
              telephotoCamera.deviceId ===
              camera.deviceId
            }

            onClick={() =>
              void switchLens(
                telephotoCamera.deviceId
              )
            }

          >
            Tele
          </button>

        )}

        <button

          disabled={disabled}

          onClick={() =>
            setShow((previous) => !previous)
          }

          aria-expanded={show}

        >
          Lens ▾
        </button>

      </div>

      {/* Digital zoom presets */}

      <div className="zoom-presets">

        {[1, 2, 3, 5, 10, 20, 40].map(
          (value) => (

            <button

              key={value}

              disabled={disabled}

              aria-pressed={
                Math.abs(zoom - value) < 0.05
              }

              onClick={() => onZoom(value)}

            >
              {value}×
            </button>

          )
        )}

      </div>

      {/* Digital zoom slider */}

      <label className="zoom-slider">

        <span>
          Digital {zoom.toFixed(1)}×
        </span>

        <input

          type="range"

          aria-label="Digital zoom"

          min={1}

          max={40}

          step={0.1}

          value={zoom}

          disabled={disabled}

          onChange={(event) =>
            onZoom(
              Number(event.target.value)
            )
          }

        />

      </label>

      {/* Lens selector */}

      {show && (

        <section className="lens-panel">

          <strong>Available cameras</strong>

          <small>

            Active camera:{" "}
            {currentDevice?.label ||
              "Unknown camera"}

          </small>

          <label>

            Select camera

            <select

              value={camera.deviceId}

              disabled={disabled}

              onChange={(event) =>
                void switchLens(
                  event.target.value
                )
              }

            >

              <option value="" disabled>
                Select lens
              </option>

              {camera.devices.map(
                (device, index) => (

                  <option

                    key={device.deviceId}

                    value={device.deviceId}

                  >

                    {device.label ||
                      `Camera ${index + 1}`}

                  </option>

                )
              )}

            </select>

          </label>

          {/* Hardware zoom */}

          {camera.hardware && (

            <label>

              Hardware Zoom{" "}

              {camera.hardwareZoom.toFixed(1)}×

              <input

                type="range"

                min={camera.hardware.min}

                max={camera.hardware.max}

                step={
                  camera.hardware.step || 0.1
                }

                value={camera.hardwareZoom}

                disabled={
                  disabled || camera.zoomBusy
                }

                onChange={(event) =>
                  void camera.setNativeZoom(
                    Number(event.target.value)
                  )
                }

              />

            </label>

          )}

          {!ultraWideCamera &&
            !supportsHalfZoom && (

              <small>

                Ultra-wide camera is not
                available through this browser.

              </small>

            )}

          <button onClick={() => setShow(false)}>
            Done
          </button>

        </section>

      )}

    </div>

  );
}