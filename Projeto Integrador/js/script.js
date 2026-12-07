const conectarArduino = document.getElementById("conectarArduino");
const valorIluminancia = document.getElementById("iluminancia");
const resistorAtual = document.getElementById("resistor");
const estado = document.getElementById("estado");
const valorApresentado = document.getElementById("valorApresentado");
const calibrar = document.getElementById("calibrar");
const slider  = document.getElementById("slider");
const valorMin = document.getElementById("valorMinimo");
const valorMax = document.getElementById("valorMaximo");
const valorCalibrado = document.getElementById("valorCalibrado");
const mascara = document.getElementById("mascara");

const flashbangSFX = new Audio("sons/flashbang_sfx.mp3");
const underwaterSFX = new Audio("sons/underwater_sfx.mp3");

flashbangSFX.preload = "auto";
underwaterSFX.preload = "auto";

console.log("AUDIO 1: ", flashbangSFX, " --- AUDIO 2: ", underwaterSFX);

let porta;
let valorMinimo = 0.0;
let valorMaximo = 0.0;
let valorCalibragem;
let mediaIluminancia;
let valorAnomalo = false;

//integração com o Arduino

conectarArduino.addEventListener("click", conexaoSerial);

async function conexaoSerial(){
    if (!("serial" in navigator)){
        estado.textContent = "Este navegador não aceita conexões serial. Dica: utilize o Google Chrome ou o Microsoft Edge.";
        return;
    }

    let leitor;

    try{
        estado.textContent = "Aguardando autorização..."

        porta = await navigator.serial.requestPort();
        await porta.open({
            baudRate: 9600
        });
        leitor = porta.readable.getReader();

        estado.textContent = "Conectado. Aguardando valores de iluminância...";

        let texto = "";

        while (true){
            const {value, done} = await leitor.read();
            
            if (done){
                break;
            }

            texto += new TextDecoder().decode(value);
            const linhas = texto.split("\n");
            texto = linhas.pop();
    
            for (let linha of linhas){
                linha = linha.trim();
                if (linha === "") { continue; }
    
                mediaIluminancia = Number(linha.split(",")[2]);
                const resistorAuxiliar = linha.split(",")[1];
                const iluminancia = Number(linha.split(",")[0]);
    
                if (linha.split(",").length !== 3 || !Number.isFinite(iluminancia)){
                    console.warn("Leitura inválida: ", linha);
                    continue;
                }

                resistorAtual.textContent = resistorAuxiliar;
                
                valorApresentado.textContent = mediaIluminancia.toFixed(2) > 0.0? 
                    mediaIluminancia.toFixed(2) : 
                    "Calculando média, aguarde...";
                estado.textContent = "Conectado.";
                if (mediaIluminancia !== 0.0) { calibrar.disabled = false; console.log("IHHHRRAAAAAA!!!!");}

                if (!slider.disabled && Math.abs(slider.value - mediaIluminancia.toFixed(2)) > 5.0){ 
                    slider.value = mediaIluminancia.toFixed(2); 
                    //tentar animacao slider
                }

                //valores anomalos

                if (valorMaximo !== 0 && valorMinimo !== 0){
                    if (iluminancia >  valorMaximo && iluminancia > 600){
                        slider.value = valorMaximo;
                        valorApresentado.textContent = iluminancia;

                        if (!valorAnomalo){
                            //PROGRAMACAO FLASHBANG

                            mascara.animate(
                                [
                                    { backgroundColor: "white", opacity: 1 },
                                    { opacity: 0 }
                                ],
                                {
                                    duration: 5000,
                                    easing: "ease-out",
                                    fill: "forwards"
                                }
                            );

                            flashbangSFX.currentTime = 0;
                            flashbangSFX.play().catch(() => { });

                            valorAnomalo = true;
                        }
                    }
                    else if (iluminancia < valorMinimo){
                        slider.value = valorMinimo;
                        valorApresentado.textContent = iluminancia;

                        if (!valorAnomalo){
                            //PROGRAMACAO UNDERWATER 
                            mascara.animate(
                                [
                                    {backgroundColor: "#001340", opacity:0.25},
                                    {opacity: 1 },
                                    { opacity: 0 }
                                ],
                                {
                                    duration: 9000,
                                    easing: "ease-out",
                                    fill: "forwards"
                                }
                            );

                            underwaterSFX.currentTime = 0;
                            underwaterSFX.play().catch(() => { });

                            valorAnomalo = true;
                        }
                    }
                }

                if (valorAnomalo && iluminancia < valorMaximo && iluminancia > valorMinimo){ valorAnomalo = false; }
          
            }
        }
        
    }

    catch (erro){
        estado.textContent = "Erro na conexão: " + erro.message;
        console.error(erro);
    }
    finally{
        if(leitor){ leitor.releaseLock(); }
        slider.disabled = true;
        calibrar.disabled = true;
    }

}

//calibragem e slider

calibrar.addEventListener("click", () => {
    valorCalibragem = mediaIluminancia.toFixed(2);
    valorMinimo = 0.5*mediaIluminancia;
    valorMaximo = 1.75*mediaIluminancia;

    slider.disabled = false;
    slider.min = valorMinimo;
    slider.max = valorMaximo;

    valorMin.textContent = valorMinimo.toFixed(2);
    valorMax.textContent = valorMaximo.toFixed(2);
    valorCalibrado.textContent = mediaIluminancia.toFixed(2);
    
    slider.value = mediaIluminancia.toFixed(2);
});