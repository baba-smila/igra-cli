import { AudioAnalysisPlugin } from "@igrajs/audio-analysis";
import { sketch } from "@igrajs/core";
import { Angle, lerpMem, mapRange, pulsate } from "@igrajs/core/math";
import { AudioResource } from "@igrajs/core/resources";

sketch({
    interval: 5,
    amplify: 50,
    plugins: {
        audio: {
            advanced: {
                contrastIntensity: 2,
            }
        }
    },
    resources: {
        audio: {
            enable: false,
            source: 'microphone',
            url: 'assets/audio/time.mp3',

        }
    }
}, ({ d2, width, height, center, audio, settings: { interval }, }) => {
    const amount = Math.floor(width / interval);
    const map = audio.map(amount);
    const rotationLerp = lerpMem(0, 15);
    const scaleLerp = lerpMem(1, 2);

    return ({ time, frame, settings: { interval }, watch }) => {
        const dir = time % 10;
        const rotation = rotationLerp(audio.metrics.volume);//pulsate(time % 360, 20);


        d2.clearRect(0, 0, width, height);
        d2.translate(center.x, center.y);
        let size = interval;

        for (let i = 0; i < amount; i++) {
            const volume = map.volume(i);
            const scale = 1 + scaleLerp(volume) / 15;
            const finalSize = size + interval * i * scale;
            const color = `rgba(${frame % 255},${volume * 255},${frame % 255},${volume + .3})`;
            const angle = Angle.fromDegrees(rotation * (i + 5 / amount));

            watch({
                rotation,
                scale,
            });

            d2.save();
            d2.rotate(angle.radians);
            d2.strokeStyle = color;
            d2.scale(scale, scale);
            // d2.lineWidth = 1 + volume * 2;


            d2.strokeRect(-finalSize / 2, -finalSize / 2, finalSize, finalSize);


            // d2.translate(interval / 2, interval / 2)
            // d2.strokeStyle = 'rgba(255,255,255,.4)';
            // d2.strokeRect(-finalSize / 2, -finalSize / 2, finalSize, finalSize);
            size += interval;
            d2.restore();
        }
    };
},
    {
        breaking: '*',
        resources: {
            audio: AudioResource
        },
        plugins: {
            audio: AudioAnalysisPlugin
        }
    })