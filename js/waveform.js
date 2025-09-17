// waveform.js
export function drawChannelWaveform(canvas, channelData, bitDepth, duration, channelNumber, markerTime=null, timeOffset=0) {
    const ctx = canvas.getContext('2d');
    const maxAmplitude = Math.pow(2, bitDepth - 1) - 1;
    const marginLeft = 40, marginBottom = 30;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw axes
    ctx.strokeStyle = "#000"; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(marginLeft, 0); ctx.lineTo(marginLeft, canvas.height - marginBottom); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(marginLeft, canvas.height - marginBottom); ctx.lineTo(canvas.width, canvas.height - marginBottom); ctx.stroke();

    // Draw waveform
    ctx.beginPath();
    ctx.strokeStyle = "blue";
    const step = Math.ceil(channelData.length / (canvas.width - marginLeft));
    const centerY = (canvas.height - marginBottom)/2;

    for (let i = 0; i < channelData.length; i += step) {
        const x = marginLeft + (i / channelData.length) * (canvas.width - marginLeft);
        const y = centerY - (channelData[i] * (canvas.height - marginBottom)/2);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Time labels
    ctx.fillStyle = "#000"; ctx.font = "12px Arial";
    let timeStep = duration >= 60 ? Math.max(10, Math.floor(duration/10)) :
                   duration >= 1  ? Math.max(1, Math.floor(duration/10)) :
                                    duration / 10;

    for (let t=0; t<=duration; t+=timeStep) {
        const totalTime = t + timeOffset;
        let label;
        if(duration>=60){
            label = `${Math.floor(totalTime/60)}m ${Math.floor(totalTime%60)}s`;
        } else if(duration>=1){
            label = `${Math.floor(totalTime)}s ${Math.floor((totalTime%1)*1000)}ms`;
        } else label = `${Math.floor(totalTime*1000)}ms`;

        const x = marginLeft + (t/duration)*(canvas.width - marginLeft);
        ctx.fillText(label, x-20, canvas.height-10);
        ctx.beginPath();
        ctx.moveTo(x, canvas.height-marginBottom-5);
        ctx.lineTo(x, canvas.height-marginBottom+5);
        ctx.stroke();
    }

    // Amplitude and channel labels
    ctx.fillText(maxAmplitude, 5, 12);
    ctx.fillText(-maxAmplitude, 5, canvas.height-marginBottom);
    ctx.fillText("Channel " + channelNumber, canvas.width-100, 12);

    // Marker
    if(markerTime!==null){
        const xMarker = marginLeft + ((markerTime - timeOffset)/duration)*(canvas.width-marginLeft);
        ctx.strokeStyle = "red"; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(xMarker,0); ctx.lineTo(xMarker,canvas.height-marginBottom); ctx.stroke();
    }
}
