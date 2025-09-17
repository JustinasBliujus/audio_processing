// segment.js
import { drawChannelWaveform } from './waveform.js';
import { convertToSeconds } from './helpers.js';
import { handleMarkerClick } from './marker.js';

export function showSegment(audioBufferGlobal, bitDepthGlobal, segmentContainer, canvasArray) {
    const startVal = parseFloat(document.getElementById('segmentStart').value);
    const endVal = parseFloat(document.getElementById('segmentEnd').value);
    const startUnit = document.getElementById('startUnit').value;
    const endUnit = document.getElementById('endUnit').value;

    if(isNaN(startVal)||isNaN(endVal)||!audioBufferGlobal) return;
    const start = convertToSeconds(startVal,startUnit);
    const end = convertToSeconds(endVal,endUnit);
    if(start>=end||start<0||end>audioBufferGlobal.duration) return;

    segmentContainer.innerHTML="";
    const sampleRate = audioBufferGlobal.sampleRate;

    for(let ch=0; ch<audioBufferGlobal.numberOfChannels; ch++){
        const canvas = document.createElement('canvas');
        canvas.width=1000; canvas.height=200;
        segmentContainer.appendChild(canvas);

        const channelData = audioBufferGlobal.getChannelData(ch);
        const startSample = Math.floor(start*sampleRate);
        const endSample = Math.floor(end*sampleRate);
        const segmentData = channelData.slice(startSample,endSample);

        drawChannelWaveform(canvas, segmentData, bitDepthGlobal, end-start, ch+1, null, start);

        canvas.addEventListener('click', e=>handleMarkerClick(e, canvas, audioBufferGlobal, bitDepthGlobal, canvasArray, segmentContainer, start, document.getElementById('info')));
    }
}
