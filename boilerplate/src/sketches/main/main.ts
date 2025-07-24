import { sketch } from "@igrajs/core";

sketch({
    name: 'main',
}, ({ d2, frame }) => {

    return () => {
        d2.fillStyle = `hsl(${frame * 0.1 % 360}, 100%, 50%)`;
        d2.fillRect(0, 0, d2.canvas.width, d2.canvas.height);

        for (let i = 0; i < 100; i++) {
            const x = Math.random() * d2.canvas.width;
            const y = Math.random() * d2.canvas.height;
            const size = Math.random() * 50 + 10;
            const angle = frame * 0.01 + i;

            d2.save();
            d2.translate(x, y);
            d2.rotate(angle);
            d2.fillStyle = `hsl(${(frame + i) * 0.1 % 360}, 100%, 50%)`;
            d2.fillRect(-size / 2, -size / 2, size, size);
            d2.restore();
        }

    };
});