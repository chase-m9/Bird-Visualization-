

const birds = [
  { name: "Bald Eagle", habitat: "Coastal", length: 85, wingspan: 210 },
  { name: "Eastern Bluebird", habitat: "Grassland", length: 18, wingspan: 30 },
  { name: "Great Blue Heron", habitat: "Wetland", length: 102, wingspan: 185 },
  { name: "Northern Cardinal", habitat: "Forest", length: 22, wingspan: 30 },
  { name: "Peregrine Falcon", habitat: "Coastal", length: 42, wingspan: 105 },
  { name: "House Sparrow", habitat: "Forest", length: 15, wingspan: 20 },
  { name: "Snowy Egret", habitat: "Wetland", length: 61, wingspan: 100 },
  { name: "Ruby-throated Hummingbird", habitat: "Forest", length: 9, wingspan: 11 },
  { name: "Greater Roadrunner", habitat: "Desert", length: 56, wingspan: 58 },
  { name: "Bearded Vulture", habitat: "Mountain", length: 95, wingspan: 220 },
  { name: "Barn Owl", habitat: "Grassland", length: 36, wingspan: 95 },
  { name: "Cactus Wren", habitat: "Desert", length: 19, wingspan: 28 }
];


const habitatColors = {
  Forest: "#406a30ff",
  Wetland: "#096353ff",
  Grassland: "#a2dd75ff",
  Coastal: "#3075b9ff",
  Desert: "#eed5a8ff",
    Mountain: "rgba(213, 246, 251, 1)"
};


const svg = d3.select("#bird-chart");

const chartWidth = 800;
const chartHeight = 420;

const margin = { top: 20, right: 30, bottom: 60, left: 65 };
const innerWidth = chartWidth - margin.left - margin.right;
const innerHeight = chartHeight - margin.top - margin.bottom;


const chart = svg.append("g")
  .attr("transform", `translate(${margin.left}, ${margin.top})`);


const xScale = d3.scaleLinear()
  .domain([0, 110])
  .range([0, innerWidth]);

const yScale = d3.scaleLinear()
  .domain([0, 230])
  .range([innerHeight, 0]);


chart.append("g")
  .attr("class", "grid")
  .call(d3.axisLeft(yScale).ticks(5).tickSize(-innerWidth).tickFormat(""));


chart.append("g")
  .attr("class", "axis")
  .attr("transform", `translate(0, ${innerHeight})`)
  .call(d3.axisBottom(xScale));

chart.append("g")
  .attr("class", "axis")
  .call(d3.axisLeft(yScale));


svg.append("text")
  .attr("x", margin.left + innerWidth / 2)
  .attr("y", chartHeight - 8)
  .attr("text-anchor", "middle")
  .text("Body length (cm)");

svg.append("text")
  .attr("transform", "rotate(-90)")
  .attr("x", -(margin.top + innerHeight / 2))
  .attr("y", 17)
  .attr("text-anchor", "middle")
  .text("Wingspan (cm)");


const dots = chart.append("g");


const tooltip = d3.select("#tooltip");


function updatePage() {
 
  const selectedHabitat = document.querySelector("#habitat-filter").value;
  const searchText = document.querySelector("#bird-search").value.toLowerCase();

 
  const filteredBirds = birds.filter(bird => {
    const matchesHabitat = selectedHabitat === "All" || bird.habitat === selectedHabitat;
    const matchesSearch = bird.name.toLowerCase().includes(searchText);
    return matchesHabitat && matchesSearch;
  });


 


  const circles = dots.selectAll("circle")
    .data(filteredBirds, bird => bird.name);


  circles.exit().remove();

  // Add a new circle for each new bird.
  const newCircles = circles.enter()
    .append("circle")
    .attr("class", "dot")
    .attr("r", 0);

  // Combine new and existing circles, then position and color them.
  newCircles.merge(circles)
    .attr("cx", bird => xScale(bird.length))
    .attr("cy", bird => yScale(bird.wingspan))
    .attr("r", bird => Math.max(6, Math.min(13, 5 + bird.length / 15)))
    .attr("fill", bird => habitatColors[bird.habitat])
    .on("mousemove", function(event, bird) {
      tooltip
        .style("opacity", 1)
        .style("left", (event.pageX + 12) + "px")
        .style("top", (event.pageY + 12) + "px")
        .html(`<strong>${bird.name}</strong><br>
               Habitat: ${bird.habitat}<br>
               Body length: ${bird.length} cm<br>
               Wingspan: ${bird.wingspan} cm`);
    })
    .on("mouseleave", function() {
      tooltip.style("opacity", 0);
    });

  // Update the data table.
  const tableRows = d3.select("#bird-table")
    .selectAll("tr")
    .data(filteredBirds, bird => bird.name);

  tableRows.exit().remove();

  const newRows = tableRows.enter().append("tr");
  newRows.append("td");
  newRows.append("td");
  newRows.append("td");
  newRows.append("td");

  newRows.merge(tableRows).html(bird => `
    <td><strong>${bird.name}</strong></td>
    <td>${bird.habitat}</td>
    <td>${bird.length} cm</td>
    <td>${bird.wingspan} cm</td>
  `);

  if (filteredBirds.length === 0) {
    d3.select("#bird-table")
      .html('<tr><td colspan="4">No birds found. Try another search.</td></tr>');
  }
}

const legend = d3.select("#legend");

Object.entries(habitatColors).forEach(([habitat, color]) => {
  legend.append("span")
    .html(`<i style="background:${color}"></i>${habitat}`);
});


document.querySelector("#habitat-filter")
  .addEventListener("change", updatePage);

document.querySelector("#bird-search")
  .addEventListener("input", updatePage);

updatePage();
