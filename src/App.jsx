import React, { useState, useEffect, useCallback, useRef } from "react";
import "./App.css";
import back from "./public/back2.png";
import backw from "./public/back.jpg";

const TARGET_DATE = new Date("2026-12-17T11:00:00").getTime();

function App() {
  const [timeLeft, setTimeLeft] = useState(null);
  const [timerStyles, setTimerStyles] = useState({
    top: "63%",
    left: "51%",
    width: "25%",
    height: "10%",
    digitSize: "3.2vw",
    labelSize: "0.7vw",
    gap: "1vw",
    imgTranslateX: 0,
  });

  const imgRef = useRef(null);
  const containerRef = useRef(null);

  const pad = (num) => num.toString().padStart(2, "0");

  const updateLayout = useCallback(() => {
    if (!imgRef.current || !containerRef.current) return;

    const img = imgRef.current;
    const container = containerRef.current;
    const containerRect = container.getBoundingClientRect();
    const isMobile = containerRect.width < 600;

    const rect = img.getBoundingClientRect();
    const intrinsicRatio = img.naturalWidth / img.naturalHeight;
    const elementRatio = rect.width / rect.height;

    let renderedWidth, renderedHeight, offsetX, offsetY;
    if (elementRatio > intrinsicRatio) {
      renderedHeight = rect.height;
      renderedWidth = rect.height * intrinsicRatio;
      offsetX = (rect.width - renderedWidth) / 2;
      offsetY = 0;
    } else {
      renderedWidth = rect.width;
      renderedHeight = rect.width / intrinsicRatio;
      offsetX = 0;
      offsetY = (rect.height - renderedHeight) / 2;
    }
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const basePixelX = offsetX + renderedWidth * 0.525;
    const basePixelY = offsetY + renderedHeight * 0.566;
    const finalLeft = centerX + (basePixelX - centerX);
    const finalTop = centerY + (basePixelY - centerY);

    let imgTranslateX = 0;
    if (isMobile) {
      const containerCenterX = containerRect.width / 2;
      imgTranslateX = containerCenterX - finalLeft;
    }

    console.log(imgTranslateX);

    setTimerStyles({
      top: `${finalTop}px`,
      left: `${finalLeft}px`,
      width: `${renderedWidth * 0.31}px`,
      height: `${renderedHeight * 0.08}px`,
      digitSize: `${renderedWidth * 0.035}px`,
      labelSize: `${renderedWidth * 0.007}px`,
      gap: `${renderedWidth * 0.01}px`,
      imgTranslateX: imgTranslateX,
    });
  }, []);

  const calculateTime = useCallback((currentTimeStr) => {
    const target = new Date(TARGET_DATE);
    const now = new Date(currentTimeStr);

    if (now >= target) {
      return;
    }

    let years = target.getFullYear() - now.getFullYear();
    let months = target.getMonth() - now.getMonth();
    let days = target.getDate() - now.getDate();

    if (days < 0) {
      months--;
      const previousMonth = new Date(
        target.getFullYear(),
        target.getMonth(),
        0
      );
      days += previousMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    // Calculate remaining time for hours, minutes, seconds
    const differenceMS = target.getTime() - now.getTime();
    const hours = Math.floor(
      (differenceMS % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );
    const minutes = Math.floor((differenceMS % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((differenceMS % (1000 * 60)) / 1000);

    setTimeLeft({
      months: pad(years * 12 + months),
      days: pad(days),
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds),
    });
  }, []);

  useEffect(() => {
    let offset = 0;
    const initializeTimer = async () => {
      try {
        const response = await fetch("https://worldtimeapi.org/api/ip");
        const data = await response.json();
        const serverTime = new Date(data.datetime).getTime();
        const localTime = new Date().getTime();
        offset = serverTime - localTime;
      } catch (error) {
        console.error("API Error, using local time instead:", error);
      }

      calculateTime(new Date().getTime() + offset);

      const timerId = setInterval(() => {
        const currentAdjustedTime = new Date().getTime() + offset;
        calculateTime(currentAdjustedTime);
      }, 1000);

      return () => clearInterval(timerId);
    };

    initializeTimer();

    const resizeObserver = new ResizeObserver(() => updateLayout());
    if (imgRef.current) resizeObserver.observe(imgRef.current);
    if (containerRef.current) resizeObserver.observe(containerRef.current);

    window.addEventListener("DOMContentLoaded", updateLayout);
    window.addEventListener("resize", updateLayout);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateLayout);
    };
  }, [calculateTime, updateLayout]);

  return (
    <div className="container" ref={containerRef}>
      <div
        className="inner-wrapper"
        style={{
          left: timerStyles.imgTranslateX,
        }}
      >
        <div className="logo-container">
          <img
            ref={imgRef}
            src={back}
            alt="Avengers Logo"
            className="logo-img"
          />
        </div>

        <div
          className="timer-wrapper"
          style={{
            top: timerStyles.top,
            left: timerStyles.left,
            width: timerStyles.width,
            height: timerStyles.height,
          }}
        >
          {timeLeft ? (
            <>
              <div
                className="time-block"
                style={{ fontSize: timerStyles.labelSize }}
              >
                <span style={{ fontSize: timerStyles.digitSize }}>
                  {timeLeft.months}
                </span>
                MONTHS
              </div>
              <div
                className="separator"
                style={{ fontSize: timerStyles.labelSize }}
              >
                <span style={{ fontSize: timerStyles.digitSize }}>:</span>&nbsp;
              </div>
              <div
                className="time-block"
                style={{ fontSize: timerStyles.labelSize }}
              >
                <span style={{ fontSize: timerStyles.digitSize }}>
                  {timeLeft.days}
                </span>
                DAYS
              </div>
              <div
                className="separator"
                style={{ fontSize: timerStyles.labelSize }}
              >
                <span style={{ fontSize: timerStyles.digitSize }}>:</span>&nbsp;
              </div>
              <div
                className="time-block"
                style={{ fontSize: timerStyles.labelSize }}
              >
                <span style={{ fontSize: timerStyles.digitSize }}>
                  {timeLeft.hours}
                </span>
                HOURS
              </div>
              <div
                className="separator"
                style={{ fontSize: timerStyles.labelSize }}
              >
                <span style={{ fontSize: timerStyles.digitSize }}>:</span>&nbsp;
              </div>
              <div
                className="time-block"
                style={{ fontSize: timerStyles.labelSize }}
              >
                <span style={{ fontSize: timerStyles.digitSize }}>
                  {timeLeft.minutes}
                </span>
                MINUTES
              </div>
              <div
                className="separator"
                style={{ fontSize: timerStyles.labelSize }}
              >
                <span style={{ fontSize: timerStyles.digitSize }}>:</span>&nbsp;
              </div>
              <div
                className="time-block"
                style={{ fontSize: timerStyles.labelSize }}
              >
                <span style={{ fontSize: timerStyles.digitSize }}>
                  {timeLeft.seconds}
                </span>
                SECONDS
              </div>
            </>
          ) : (
            <>
              <span>Awaiting Protocol...</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
