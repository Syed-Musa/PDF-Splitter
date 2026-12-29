var fileInput = document.getElementById("file");
var oddBtn = document.getElementById("oddBtn");
var evenBtn = document.getElementById("evenBtn");
var statusBox = document.getElementById("status");

function setReady(ready) {
  oddBtn.disabled = !ready;
  evenBtn.disabled = !ready;
}

fileInput.addEventListener("change", async function () {
  setReady(false);
  var file = fileInput.files[0];
  if (!file) {
    statusBox.textContent = "Choose a PDF to start.";
    return;
  }
  statusBox.textContent = "Reading the PDF...";
  try {
    var pdf = await PDFLib.PDFDocument.load(await file.arrayBuffer());
    var total = pdf.getPageCount();
    statusBox.textContent = "Ready. This PDF has " + total + " page(s).";
    oddBtn.disabled = false;
    evenBtn.disabled = total < 2;
  } catch (error) {
    statusBox.textContent = "Could not read this file. It may be damaged or password protected.";
  }
});

// start = 0 gives pages 1, 3, 5...   start = 1 gives pages 2, 4, 6...
async function makePdf(file, start) {
  var source = await PDFLib.PDFDocument.load(await file.arrayBuffer());
  var total = source.getPageCount();

  var numbers = [];
  for (var i = start; i < total; i += 2) {
    numbers.push(i);
  }

  var result = await PDFLib.PDFDocument.create();
  var pages = await result.copyPages(source, numbers);
  for (var j = 0; j < pages.length; j++) {
    result.addPage(pages[j]);
  }

  // If the total is odd, add a blank back side for the last sheet
  if (start === 1 && total % 2 === 1) {
    var last = source.getPage(total - 1).getSize();
    result.addPage([last.width, last.height]);
  }

  return await result.save();
}

async function saveFile(start, word) {
  var file = fileInput.files[0];
  statusBox.textContent = "Making the " + word + " pages file...";
  try {
    var bytes = await makePdf(file, start);
    var name = file.name.replace(/\.pdf$/i, "") + "-" + word + ".pdf";
    var blob = new Blob([bytes], { type: "application/pdf" });

    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    statusBox.textContent = "Done: " + name;
  } catch (error) {
    statusBox.textContent = "The file was not saved. Please try again.";
  }
}

oddBtn.addEventListener("click", function () { saveFile(0, "odd"); });
evenBtn.addEventListener("click", function () { saveFile(1, "even"); });
