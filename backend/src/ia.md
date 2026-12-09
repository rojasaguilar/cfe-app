

//json crear aportacion

```http
POST
{{URL_LOCAL}}/planes/1675075b-c38a-417c-a842-a89d5bdeb938/aportes
```

```json
{
  "enviar": true, //false el backend lo interpreta como borrador
  "ofertas": [
    {
      "ofertaId": "f999a55b-ac3a-4960-aba5-d053fa454c9a",
      "empleados": [
        "5cb15acd-94a2-4462-99b2-7f771dae5aa1",
        "dec04c44-74a0-4197-9533-f0c9e192de09"
      ]
    }
  ]
}
```

```http
{{URL_LOCAL}}/planes/1675075b-c38a-417c-a842-a89d5bdeb938/aportes
```

```json
[
    {
            "aporteid": "977bee22-b509-4537-9f25-df24f6df131f",
            "planid": "1675075b-c38a-417c-a842-a89d5bdeb938",
            "departamento": {
                "nombre": "prueba",
                "departamentoid": "6c179b7c-f7ef-4b15-9cad-ffa090596b98"
            },
            "responsable": {
                "nombres": "AMERICO GUILLERMO",
                "apellidos": "SANDOVAL HERRERA",
                "empleadoid": "532f119d-f628-4334-8ce0-27f00172e1b2"
            },
            "fechacreacion": "2026-12-03T08:58:33.120Z",
            "fechaenvio": "2026-12-03T08:58:33.120Z",
            "fecharevision": null,
            "estado": "ENVIADA",
            "motivorechazo": null,
            "totalcursos": 1,
            "totalofertas": 1,
            "totalempleados": 1,
            "totalasignaciones": 1
        }
]
```