FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY NailsByMarioma.sln ./
COPY src/NailsByMarioma.Domain/NailsByMarioma.Domain.csproj src/NailsByMarioma.Domain/
COPY src/NailsByMarioma.Application/NailsByMarioma.Application.csproj src/NailsByMarioma.Application/
COPY src/NailsByMarioma.Infrastructure/NailsByMarioma.Infrastructure.csproj src/NailsByMarioma.Infrastructure/
COPY src/NailsByMarioma.API/NailsByMarioma.API.csproj src/NailsByMarioma.API/
RUN dotnet restore
COPY . .
RUN dotnet publish src/NailsByMarioma.API/NailsByMarioma.API.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "NailsByMarioma.API.dll"]
