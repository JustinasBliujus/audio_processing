// main.js
import { drawChannelWaveform } from './waveform.js';
import { handleMarkerClick } from './marker.js';
import { convertToSeconds } from './helpers.js';
import { showSegment } from './segment.js';

export let audioBufferGlobal;
export let bitDepthGlobal;
export let canvasArray = [];

const fileInput = document.getElementById('fileupload');
const container = document.getElementById('canvasContainer');
const segmentContainer = document.getElementById('segmentContainer');
const infoDiv = document.getElementById('info');

// File input
fileInput.addEventListener('change', function(){
    const file = this.files[0]; if(!file) return;
    const reader = new FileReader();
    reader.onload=function(e){
        const arrayBuffer = e.target.result;
        const dataView = new DataView(arrayBuffer);
        bitDepthGlobal = dataView.getUint16(34,true);

        const audioContext = new window.AudioContext();
        audioContext.decodeAudioData(arrayBuffer.slice(0), function(buffer){
            audioBufferGlobal = buffer;
            const numChannels = buffer.numberOfChannels;
            const duration = buffer.duration;
            const sampleRate = buffer.sampleRate;

            const fileInfoDiv = document.getElementById('fileInfo');
            fileInfoDiv.innerHTML = `
                Number of channels: ${numChannels}<br>
                Sample rate: ${sampleRate} Hz<br>
                Bit depth: ${bitDepthGlobal} bits<br><br>
            `;

            container.innerHTML="";
            canvasArray=[];
            for(let ch=0; ch<numChannels; ch++){
                const canvas = document.createElement('canvas');
                canvas.width=1000; canvas.height=200;
                container.appendChild(canvas);
                canvasArray.push(canvas);
                drawChannelWaveform(canvas, buffer.getChannelData(ch), bitDepthGlobal, duration, ch+1);
                canvas.addEventListener('click', e=>handleMarkerClick(e, canvas, audioBufferGlobal, bitDepthGlobal, canvasArray, segmentContainer, 0, infoDiv));
            }
        });
    };
    reader.readAsArrayBuffer(file);
});

// Marker input
document.getElementById('placeMarker').addEventListener('click', () => {
    if (!audioBufferGlobal) return;

    const inputVal = parseFloat(document.getElementById('markerTimeInput').value);
    const unit = document.getElementById('markerUnit').value;
    if (isNaN(inputVal)) return;

    const markerTime = convertToSeconds(inputVal, unit);
    if (markerTime < 0 || markerTime > audioBufferGlobal.duration) return;

    let infoText = `Time: ${markerTime.toFixed(3)} s<br>`;
    for (let ch = 0; ch < audioBufferGlobal.numberOfChannels; ch++) {
        const channelData = audioBufferGlobal.getChannelData(ch);
        const sampleIndex = Math.floor(markerTime * audioBufferGlobal.sampleRate);
        if (sampleIndex >= channelData.length) continue;
        const amplitudeNorm = channelData[sampleIndex];
        let amplitudeRaw;
        if (bitDepthGlobal === 16) {
            amplitudeRaw = amplitudeNorm < 0 ? Math.round(amplitudeNorm * 32768) : Math.round(amplitudeNorm * 32767);
        } else {
            const maxAmp = Math.pow(2, bitDepthGlobal - 1) - 1;
            amplitudeRaw = Math.round(amplitudeNorm * maxAmp);
        }
        infoText += `Channel ${ch + 1}: raw=${amplitudeRaw}, norm=${amplitudeNorm.toFixed(5)}<br>`;
    }
    infoDiv.innerHTML = infoText;

    canvasArray.forEach((c, idx) => {
        drawChannelWaveform(c, audioBufferGlobal.getChannelData(idx), bitDepthGlobal, audioBufferGlobal.duration, idx + 1, markerTime);
    });

    Array.from(segmentContainer.children).forEach((segCanvas, idx) => {
        const startVal = parseFloat(document.getElementById('segmentStart').value);
        const endVal = parseFloat(document.getElementById('segmentEnd').value);
        const startUnit = document.getElementById('startUnit').value;
        const endUnit = document.getElementById('endUnit').value;

        const start = convertToSeconds(startVal, startUnit);
        const end = convertToSeconds(endVal, endUnit);
        const sampleRate = audioBufferGlobal.sampleRate;
        const startSample = Math.floor(start * sampleRate);
        const endSample = Math.floor(end * sampleRate);

        const segmentData = audioBufferGlobal.getChannelData(idx).slice(startSample, endSample);
        drawChannelWaveform(segCanvas, segmentData, bitDepthGlobal, end - start, idx + 1, markerTime, start);
    });
});

document.getElementById('showSegment').addEventListener('click', ()=>{
    showSegment(audioBufferGlobal, bitDepthGlobal, segmentContainer, canvasArray);
});
