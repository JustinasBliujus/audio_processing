// marker.js
import { drawChannelWaveform } from './waveform.js';
import { formatTime } from './helpers.js';

export function handleMarkerClick(event, canvas, audioBufferGlobal, bitDepthGlobal, canvasArray, segmentContainer, segmentStartTime=0, infoDiv) {
    if(!audioBufferGlobal) return;
    const rect = canvas.getBoundingClientRect();
    const xClick = event.clientX - rect.left;
    const marginLeft = 40, width = canvas.width - marginLeft;
    const sampleRate = audioBufferGlobal.sampleRate;

    let canvasDuration = canvas.parentNode.id==='canvasContainer' ? audioBufferGlobal.duration :
                         parseFloat(document.getElementById('segmentEnd').value) - parseFloat(document.getElementById('segmentStart').value);

    const timeAtClick = segmentStartTime + (Math.max(0, xClick-marginLeft)/width)*canvasDuration;
    let infoText = `Time: ${formatTime(timeAtClick)}<br>`;

    for(let ch=0; ch<audioBufferGlobal.numberOfChannels; ch++){
        let channelData = audioBufferGlobal.getChannelData(ch);
        let segmentStartSample=0;
        if(canvas.parentNode.id!=='canvasContainer'){
            const start = parseFloat(document.getElementById('segmentStart').value);
            const end = parseFloat(document.getElementById('segmentEnd').value);
            const startSample = Math.floor(start*sampleRate);
            const endSample = Math.floor(end*sampleRate);
            channelData = channelData.slice(startSample,endSample);
            segmentStartSample=startSample;
        }
        const sampleIndex = Math.floor(timeAtClick*sampleRate)-segmentStartSample;
        if(sampleIndex<0 || sampleIndex>=channelData.length) continue;
        const amplitudeNorm = channelData[sampleIndex];
        let amplitudeRaw = bitDepthGlobal===16 ? (amplitudeNorm<0?Math.round(amplitudeNorm*32768):Math.round(amplitudeNorm*32767))
                                               : Math.round(amplitudeNorm*(Math.pow(2,bitDepthGlobal-1)-1));
        infoText+=`Channel ${ch+1}: amplitude=${amplitudeRaw}, norm=${amplitudeNorm.toFixed(5)}<br>`;
    }

    infoDiv.innerHTML=infoText;

    canvasArray.forEach((c,idx)=>{
        drawChannelWaveform(c, audioBufferGlobal.getChannelData(idx), bitDepthGlobal, audioBufferGlobal.duration, idx+1, timeAtClick);
    });

    Array.from(segmentContainer.children).forEach((segCanvas, idx)=>{
        const start = parseFloat(document.getElementById('segmentStart').value);
        const end = parseFloat(document.getElementById('segmentEnd').value);
        const startSample = Math.floor(start*sampleRate);
        const endSample = Math.floor(end*sampleRate);
        const segmentData = audioBufferGlobal.getChannelData(idx).slice(startSample,endSample);
        drawChannelWaveform(segCanvas, segmentData, bitDepthGlobal, end-start, idx+1, timeAtClick, start);
    });
}
