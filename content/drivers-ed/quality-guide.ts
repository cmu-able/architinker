// Versioned independently of question classification and practice-tag membership.
export const qualityGuideV1 = {
  version: "quality-guide-1",
  entries: [
    {
      id: "functional-suitability",
      name: "Functional suitability",
      definition:
        "How well the system's functions meet stated and implied needs in the context where people use them.",
      related: ["functional-correctness"],
      context:
        "Functional suitability is a heading in a quality model; FR is a classification for requirements. When classifying a statement, ask whether it calls for a capability or rule, a quality outcome, or a constraint.",
      lesson: {
        stakeholder:
          "The booking screens have the features we asked for, but staff still cannot finish a group booking without a spreadsheet.",
        requirement:
          "The available functions must support the agreed group-booking needs in the conditions where staff work.",
        distinction:
          "Functional suitability is a broad quality-model heading. A request to add group booking states a capability and can be FR. A judgment about how well the available functions meet users' needs concerns quality; the heading alone does not determine a statement's classification.",
        questions: [
          "Whose needs and tasks are in scope?",
          "Which workarounds show that the available functions fall short?",
          "What evidence would show that the functions meet those needs?",
        ],
        scenario: {
          source: "Booking clerk",
          stimulus: "Processes a group reservation",
          environment:
            "Representative bookings, including split payments and accessibility requests",
          artifact: "Booking application",
          response: "Supports the booking from enquiry through confirmation",
          measure:
            "Staff complete every mandatory case in the agreed acceptance set without an external spreadsheet",
        },
        architecture:
          "Understanding the whole task can expose gaps between services, inconsistent domain models, or missing handoffs. Agree on the unmet need before selecting a new component.",
        tradeoff:
          "Covering more needs can increase complexity and make common tasks harder. A boundary around supported work keeps the assessment meaningful.",
      },
    },
    {
      id: "functional-completeness",
      name: "Functional completeness",
      definition:
        "How fully the system covers the tasks and objectives it is expected to support.",
      related: [],
      parent: "functional-suitability",
      lesson: {
        stakeholder:
          "The system handles ordinary loans, but we still record renewals and lost books on paper.",
        requirement:
          "The lending functions must cover all mandatory tasks in the agreed library workflow.",
        distinction:
          "Completeness asks whether the required tasks are covered. Correctness asks whether supported tasks produce the right results. Adding renewal is a functional requirement; assessing coverage across the lending workflow is a completeness concern.",
        questions: [
          "Which tasks are mandatory?",
          "Do exceptions and infrequent tasks count?",
          "Who agrees that the task inventory is complete?",
        ],
        scenario: {
          source: "Librarian",
          stimulus: "Runs the agreed lending acceptance cases",
          environment: "A branch with the supported membership and item types",
          artifact: "Lending application",
          response: "Supports each mandatory task, including exceptions",
          measure:
            "All 24 mandatory tasks can be completed without a separate record-keeping process",
        },
        architecture:
          "A task inventory can reveal missing domain operations and responsibilities that fall between components. Trace tasks through the services and records needed to complete them.",
        tradeoff:
          "Broader coverage costs more to build and maintain. Completing a checklist also says little about how easy each task is.",
      },
    },
    {
      id: "functional-appropriateness",
      name: "Functional appropriateness",
      definition:
        "How well the system's functions help users carry out their intended tasks.",
      related: [],
      parent: "functional-suitability",
      lesson: {
        stakeholder:
          "Changing one delivery address makes us cancel the order and enter it again.",
        requirement:
          "The available order-management functions must let staff make agreed routine corrections without re-entering unrelated information.",
        distinction:
          "A function can be present and correct yet poorly suited to a task. Appropriateness concerns how the available functions help accomplish the task. Usability also considers the effort and experience of using them.",
        questions: [
          "What is the user trying to accomplish?",
          "Which steps exist only to work around the available functions?",
          "Which checks must still happen during a correction?",
        ],
        scenario: {
          source: "Customer-service agent",
          stimulus: "Corrects an address before dispatch",
          environment: "An existing order with payment already authorized",
          artifact: "Order-management application",
          response:
            "Updates the delivery details while preserving unrelated order information",
          measure:
            "Each agreed address-correction case is completed without canceling the order or re-entering its line items",
        },
        architecture:
          "Operations designed around a user's task may need different service boundaries from basic create, read, update, and delete endpoints. Preserve domain invariants across the whole correction.",
        tradeoff:
          "Specialized operations can simplify work but increase the number of workflows the system must maintain. Reusing a generic operation may shift complexity to users.",
      },
    },
    {
      id: "output-quality",
      name: "Output quality",
      definition:
        "How well generated or computed outputs meet an agreed criterion for the outcome.",
      related: [],
      parent: "functional-suitability",
      lesson: {
        stakeholder:
          "A neatly written inspection report is no use if it misses the defects the supervisor needs to review.",
        requirement:
          "Generated inspection reports must meet the agreed criteria for their intended review task.",
        distinction:
          "Output quality groups several concerns, such as accuracy, completeness, and support from source material. These need separate criteria. A fluent report can still contain errors or omissions, and generating a report is itself a capability.",
        questions: [
          "What decision will use the output?",
          "Which errors or omissions would make it unsuitable?",
          "Who will judge it, using what reference?",
        ],
        scenario: {
          source: "Inspection supervisor",
          stimulus: "Reviews a report generated from a completed inspection",
          environment: "The agreed set of inspection types and source records",
          artifact: "Report generator",
          response: "Produces a report that meets the review rubric",
          measure:
            "At least 95% of reports in the evaluation set meet every mandatory rubric criterion, with no omitted critical defect",
        },
        architecture:
          "Different output criteria can call for different validation paths, source records, and review steps. Keep the evaluation criteria visible when choosing generation and verification methods.",
        tradeoff:
          "More checks can add delay and human review work. A single overall score can hide a serious weakness in one criterion.",
      },
    },
    {
      id: "accuracy",
      name: "Correctness and accuracy",
      definition:
        "Results agree with an independent reference or observed condition.",
      related: [
        "functional-correctness",
        "grounding",
        "robustness",
        "fairness",
      ],
      parent: "output-quality",
      context:
        "Correctness and accuracy share an entry here. In practice, the tags distinguish results that follow domain rules from results that agree with an independent reference.",
      lesson: {
        stakeholder:
          "The estimates need to be close enough to the actual arrival times to plan transfers.",
        requirement:
          "Arrival estimates must agree with observed arrivals within an agreed tolerance.",
        distinction:
          "To assess accuracy, compare a result with an independent reference or an observed condition. Functional correctness may use domain rules as its test. Robustness asks whether quality remains acceptable when conditions degrade. Fairness may involve comparing errors across groups.",
        questions: [
          "What is the reference and how reliable is it?",
          "Which error measure captures the harm an incorrect estimate could cause?",
          "Which routes and operating conditions must be represented?",
        ],
        scenario: {
          source: "Passenger",
          stimulus: "Requests an arrival estimate",
          environment: "Normal weekday operation on the supported routes",
          artifact: "Arrival prediction service",
          response:
            "Returns an estimate evaluated against the observed arrival",
          measure:
            "At least 90% of estimates are within three minutes on the agreed evaluation sample",
        },
        architecture:
          "Accuracy requirements can shape how the system validates inputs, moves data through its pipelines, selects models, handles uncertainty, and evaluates results independently.",
        tradeoff:
          "Lower error overall can hide worse predictions for particular routes. More complex models may be harder to explain and operate.",
      },
    },
    {
      id: "grounding",
      name: "Grounding",
      definition:
        "Claims are supported by the source material specified for the task.",
      related: ["accuracy", "decision-traceability", "output-completeness"],
      parent: "output-quality",
      lesson: {
        stakeholder:
          "Every claim in the summary needs support in the supplied case files.",
        requirement:
          "The summary must keep claims within what the specified source material supports.",
        distinction:
          "Grounding asks whether the specified sources support a claim. Accuracy asks whether the claim agrees with a reference. The two can diverge: a source may contain an error, and a true claim may have no support in the supplied material. Being able to follow a citation does not establish that it supports the claim.",
        questions: [
          "Which sources are permitted?",
          "What counts as a supported claim?",
          "How should conflicting or missing evidence be handled?",
        ],
        scenario: {
          source: "Case worker",
          stimulus: "Requests a summary of the supplied case files",
          environment: "Files may conflict or omit relevant facts",
          artifact: "Case summarizer",
          response:
            "Produces supported claims and identifies insufficient evidence",
          measure:
            "In the agreed claim-level evaluation, at least 98% of factual claims are supported by the supplied files",
        },
        architecture:
          "Grounding requirements can shape which material the system retrieves, how it presents evidence to the model, when it declines to make a claim, and how claims are verified. They also affect the choice of evaluation data. Retrieving a source does not guarantee that it supports the answer.",
        tradeoff:
          "Restricting claims to the supplied evidence can leave an answer incomplete. Checking claims adds latency and cost, and domain reviewers need to agree on how much support is enough.",
      },
    },
    {
      id: "output-completeness",
      name: "Output completeness",
      definition:
        "Required parts of an output are present at the specified level of detail.",
      related: ["grounding"],
      parent: "output-quality",
      lesson: {
        stakeholder:
          "The handover summary reads well, but it keeps leaving out unresolved maintenance issues.",
        requirement:
          "Each handover summary must include the required information from the shift record at the agreed level of detail.",
        distinction:
          "Completeness concerns missing required content. Accuracy concerns whether included content is correct, and grounding concerns its support in the specified sources. Adding unsupported details cannot repair missing evidence.",
        questions: [
          "Which information must always be included?",
          "What counts as enough detail?",
          "How should the summary report missing source information?",
        ],
        scenario: {
          source: "Incoming shift leader",
          stimulus: "Requests the handover summary",
          environment:
            "The shift record contains resolved and unresolved issues",
          artifact: "Handover summarizer",
          response:
            "Includes all unresolved issues and their required handover fields",
          measure:
            "Every unresolved critical issue in the agreed evaluation records appears with its identifier, status, and next action",
        },
        architecture:
          "Explicit content obligations can affect source selection, structured intermediate records, and checks for omissions before a summary is released.",
        tradeoff:
          "Including every detail can bury urgent information. Limiting the required content makes summaries shorter, but the omissions need stakeholder agreement.",
      },
    },
    {
      id: "confidence-calibration",
      name: "Confidence calibration",
      definition:
        "The confidence the system reports matches how often it is correct in the relevant evaluation population.",
      related: [],
      parent: "output-quality",
      lesson: {
        stakeholder:
          "When the system says it is 90% confident, reviewers need to know how often it is actually right.",
        requirement:
          "Reported confidence must agree with observed correctness within an agreed tolerance on the evaluation population.",
        distinction:
          "Calibration compares stated confidence with observed success rates across cases. Accuracy measures how often results are correct. A model can be accurate yet overconfident, and a calibrated model can still make too many mistakes for its task.",
        questions: [
          "What event does the confidence estimate describe?",
          "Which population and time period are being evaluated?",
          "How will uncertainty from small samples be reported?",
        ],
        scenario: {
          source: "Quality reviewer",
          stimulus:
            "Checks confidence scores on labeled document classifications",
          environment:
            "A held-out set with at least 200 cases in each evaluated confidence band",
          artifact: "Classification service and confidence output",
          response: "Reports confidence that matches observed correctness",
          measure:
            "In each agreed ten-percentage-point band, mean confidence differs from observed accuracy by no more than five percentage points",
        },
        architecture:
          "Calibration needs retained predictions, trustworthy outcome labels, and evaluation by relevant groups and conditions. Recalibration may need its own versioned release process.",
        tradeoff:
          "Narrower confidence bands need more evidence. Calibration measured on past cases may stop holding when the operating population changes.",
      },
    },
    {
      id: "performance-efficiency",
      name: "Performance efficiency",
      definition:
        "How quickly the system works, how much work it can handle, and how much it consumes in resources under stated conditions.",
      related: [],
      lesson: {
        stakeholder:
          "The forecast finishes quickly on a large machine, but we cannot afford that much compute for every run.",
        requirement:
          "Forecast runs must meet the agreed completion-time and workload targets within the resource budget.",
        distinction:
          "Performance efficiency brings timing, capacity, and resource use together. A faster result may consume more resources. A runtime resource limit is a quality concern; a project funding limit is a business constraint.",
        questions: [
          "Which workload must meet the target?",
          "Which resources and costs are measured?",
          "Can one target be traded against another?",
        ],
        scenario: {
          source: "Planning analyst",
          stimulus: "Starts the daily forecast",
          environment: "The agreed 30-day dataset on the benchmark environment",
          artifact: "Forecast pipeline",
          response:
            "Completes the forecast within both time and resource limits",
          measure:
            "Finishes within 20 minutes using no more than eight CPU-hours and 16 GiB peak resident memory",
        },
        architecture:
          "Measure timing and resource use together before choosing parallelism, data layouts, or execution placement. A change that improves one measure can worsen another.",
        tradeoff:
          "Extra parallel workers can shorten elapsed time while consuming more total compute. Tighter resource limits may reduce the workload the system can handle.",
      },
    },
    {
      id: "performance",
      name: "Performance",
      definition:
        "How long an operation takes, the rate at which work is completed, or the resources used for a specified operation or workload.",
      related: ["response-time", "throughput", "scalability", "freshness"],
      parent: "performance-efficiency",
      lesson: {
        stakeholder: "People abandon checkout when it feels stuck.",
        requirement:
          "Under the stated peak workload, checkout confirmation must meet an agreed response-time target.",
        distinction:
          "A response-time target measures how the running system performs. A deadline for delivering the checkout feature is a business constraint. Requiring a cache prescribes a technical solution and is a technical constraint.",
        questions: [
          "Which operation are we measuring, and under what workload?",
          "Which percentile must meet the target, and where does measurement start and end?",
          "How should failures and background work count toward the target?",
        ],
        scenario: {
          source: "Customer",
          stimulus: "Submits an order",
          environment: "500 concurrent checkout users with representative data",
          artifact: "Checkout service",
          response: "Returns the accepted order confirmation",
          measure:
            "At least 95% complete within two seconds, measured at the service boundary",
        },
        architecture:
          "Performance requirements can affect data access, which dependencies must respond before work can continue, capacity planning, and where work runs. Agree on the workload and an end-to-end performance budget before choosing tactics.",
        tradeoff:
          "Caching can reduce latency, but the system then needs rules for keeping cached data fresh and invalidating stale entries. More replicas consume resources and require coordination.",
      },
    },
    {
      id: "response-time",
      name: "Response time",
      definition:
        "The time between a defined stimulus and the corresponding system response.",
      related: ["performance"],
      parent: "performance",
      lesson: {
        stakeholder:
          "After I scan a parcel, I need to know whether it was accepted before I pick up the next one.",
        requirement:
          "Scan confirmation must reach the operator within the agreed time under the stated workload.",
        distinction:
          "Response time measures one interval from a defined stimulus to a defined response. Throughput counts completed work over time. An acknowledgement of receipt is a different endpoint from confirmation that processing succeeded.",
        questions: [
          "Where does the interval begin and end?",
          "Which percentile or maximum matters?",
          "How are timeouts and failed scans counted?",
        ],
        scenario: {
          source: "Parcel operator",
          stimulus: "Scans a parcel barcode",
          environment:
            "Forty active scanners on the supported warehouse network",
          artifact: "Scan-processing path",
          response: "Displays whether the parcel was accepted",
          measure:
            "At least 99% of valid scans receive confirmation within 500 milliseconds, measured from scanner input to displayed result",
        },
        architecture:
          "An end-to-end target needs a budget across the device, network, and services. Queues and remote calls on that path can dominate the result.",
        tradeoff:
          "Responding before work completes may shorten apparent latency while changing the meaning of confirmation. Faster rejection also does not establish faster successful processing.",
      },
    },
    {
      id: "throughput",
      name: "Throughput",
      definition:
        "How much useful work the system completes in a specified time under a stated workload.",
      related: ["performance"],
      parent: "performance",
      lesson: {
        stakeholder:
          "Each invoice loads quickly, but the overnight queue is still growing.",
        requirement:
          "The invoice pipeline must complete the agreed volume of useful work per unit of time under sustained load.",
        distinction:
          "Throughput counts completed work, not merely accepted requests. Response time measures how long an individual operation takes. Batching may improve throughput while making each item wait longer.",
        questions: [
          "What counts as a completed invoice?",
          "What mix of invoice sizes and errors is representative?",
          "How long must the rate be sustained?",
        ],
        scenario: {
          source: "Billing scheduler",
          stimulus: "Submits the nightly invoice batch",
          environment:
            "A representative mix of invoice sizes with downstream accounting available",
          artifact: "Invoice pipeline",
          response:
            "Validates and posts invoices without an increasing backlog",
          measure:
            "Completes at least 12,000 valid invoices per hour for four hours, with failed items reported separately",
        },
        architecture:
          "Worker concurrency, partitioning, downstream limits, and backpressure affect sustained completion rates. Measure the slowest stage as well as the entry point.",
        tradeoff:
          "Bigger batches may increase throughput but delay individual results. More workers can overload a shared database and reduce the useful completion rate.",
      },
    },
    {
      id: "capacity",
      name: "Capacity",
      definition:
        "How much workload, how many users, or how much data the system can handle while meeting its required service levels.",
      related: [],
      parent: "performance",
      lesson: {
        stakeholder:
          "We need to know how many active classrooms one installation can support before lessons start slowing down.",
        requirement:
          "The installation must support the agreed concurrent workload while keeping its response and error targets.",
        distinction:
          "Capacity is a limit for a particular configuration and service level. Scalability concerns how service levels change as workload or system size grows. A user count without an activity pattern does not define a useful capacity target.",
        questions: [
          "How active is each concurrent user?",
          "Which service levels must still hold?",
          "What data volume and system configuration apply?",
        ],
        scenario: {
          source: "School coordinator",
          stimulus: "Starts simultaneous classroom exercises",
          environment:
            "The reference installation with 200 stored lessons and the agreed pupil activity mix",
          artifact: "Classroom service",
          response:
            "Handles the concurrent exercises within its service targets",
          measure:
            "Supports 1,500 active pupils for 30 minutes with 95th-percentile responses below two seconds and fewer than 1% failed requests",
        },
        architecture:
          "Capacity planning needs realistic user activity, memory growth, storage limits, and dependency quotas. Record the configuration with every measured limit.",
        tradeoff:
          "Leaving headroom reduces the number of users served per installation but helps absorb bursts. Capacity measured with small datasets can overstate what a mature installation supports.",
      },
    },
    {
      id: "resource-efficiency",
      name: "Resource efficiency",
      definition:
        "The resources the system uses to complete a specified amount of useful work.",
      related: [],
      parent: "performance-efficiency",
      lesson: {
        stakeholder:
          "Doubling the image volume should not mean paying for twice as much idle processing.",
        requirement:
          "Processing a defined amount of useful image work must stay within the agreed resource limits.",
        distinction:
          "Efficiency relates resource use to useful work. Total consumption can rise even as work per resource improves. Resource efficiency is broader than energy efficiency and differs from a project purchasing budget.",
        questions: [
          "What is one unit of useful work?",
          "Which idle time and shared resources are included?",
          "Must output quality remain fixed during comparison?",
        ],
        scenario: {
          source: "Archive operator",
          stimulus: "Processes a batch of scanned pages",
          environment: "The fixed benchmark host and representative page mix",
          artifact: "Image-processing worker",
          response: "Produces accepted page images within the resource budget",
          measure:
            "Processes 10,000 pages using at most six CPU-hours and 20 GiB of temporary disk, with the agreed image-quality checks passing",
        },
        architecture:
          "Profiling can guide data reuse, streaming, scheduling, and allocation choices. Compare resource use at the same workload and output quality.",
        tradeoff:
          "Caching can save repeated compute while using more memory or storage. A cheaper run that drops required work is not an efficiency improvement at the same service level.",
      },
    },
    {
      id: "compute-memory-efficiency",
      name: "Compute and memory efficiency",
      definition:
        "How much compute time and memory the system uses to complete a specified useful workload.",
      related: [],
      parent: "resource-efficiency",
      lesson: {
        stakeholder:
          "The route calculation is fast enough, but it exhausts memory on the field laptop.",
        requirement:
          "Route calculation must complete the agreed workload within the CPU and memory limits of the supported device.",
        distinction:
          "CPU time measures processing consumed; elapsed time also includes waiting. Peak resident memory differs from total allocation over a run. A requirement to use a specific algorithm prescribes a solution rather than a resource outcome.",
        questions: [
          "Which devices and route sizes must be supported?",
          "Are startup and temporary allocations included?",
          "Which response-time target must still hold?",
        ],
        scenario: {
          source: "Field planner",
          stimulus: "Calculates routes for 2,000 delivery stops",
          environment:
            "The supported laptop with the benchmark road dataset already loaded",
          artifact: "Route-calculation process",
          response:
            "Completes the calculation within the agreed resource limits",
          measure:
            "Uses at most 120 CPU-seconds and 1 GiB peak resident memory across the benchmark cases",
        },
        architecture:
          "Data representation, indexing, streaming, and work reuse can matter more than adding hardware. Measure peaks and the lifetime of retained objects.",
        tradeoff:
          "Precomputed tables can reduce CPU use while increasing memory. Recomputing data can save memory but consume more processing time.",
      },
    },
    {
      id: "energy-efficiency",
      name: "Energy efficiency",
      definition:
        "How much energy the system consumes to complete a specified amount of useful work.",
      related: ["battery-endurance"],
      parent: "resource-efficiency",
      lesson: {
        stakeholder:
          "We want each sensor report to use less energy without losing the readings we depend on.",
        requirement:
          "The device must deliver the agreed sensing workload within an energy budget while preserving required reading quality.",
        distinction:
          "Energy efficiency measures energy per useful workload. Battery endurance also depends on battery capacity, age, and operating conditions. Lower instantaneous power does not always mean less total energy if the task takes longer.",
        questions: [
          "Which sensing and communication work is included?",
          "At what temperature and signal strength?",
          "What sampling quality and delivery rate must be preserved?",
        ],
        scenario: {
          source: "Environmental sensor",
          stimulus: "Performs its scheduled measurement and upload",
          environment:
            "Twenty degrees Celsius and the agreed radio-signal conditions",
          artifact: "Sensor device and firmware",
          response: "Samples and delivers the required readings",
          measure:
            "Uses no more than 0.5 watt-hours per 1,000 successfully delivered readings at the agreed sampling accuracy",
        },
        architecture:
          "Radio use, sleep schedules, batching, and local processing all affect energy use. Measure at a boundary that includes the work needed to deliver the result.",
        tradeoff:
          "Batching transmissions can save energy but delay readings. Processing locally may reduce radio use while increasing compute consumption.",
      },
    },
    {
      id: "compatibility-and-integration",
      name: "Compatibility and integration",
      definition:
        "How systems share an environment, exchange information, and fit together as components.",
      related: [],
      lesson: {
        stakeholder:
          "The new records service has to work with the clinics we already have and be practical to connect to the next one.",
        requirement:
          "The records service must work with supported peers and allow new conforming peers to be connected within agreed limits.",
        distinction:
          "This heading groups coexistence, interoperability, and integrability. Sharing an environment, using exchanged data correctly, and adding a new component are separate outcomes and need separate checks.",
        questions: [
          "Which peers and environments are supported?",
          "What meaning must survive information exchange?",
          "What effort is acceptable when a new peer joins?",
        ],
        scenario: {
          source: "Integration team",
          stimulus: "Connects a new clinic to the records service",
          environment:
            "Two existing clinics remain active on supported interface versions",
          artifact: "Records exchange and integration boundary",
          response:
            "Adds the clinic and preserves correct exchange for existing peers",
          measure:
            "Connection takes at most three engineer-days, all agreed semantic checks pass, and existing peers retain their service targets",
        },
        architecture:
          "Review shared contracts, version support, resource isolation, and the work needed to configure a peer. Passing one kind of compatibility test does not cover the others.",
        tradeoff:
          "Supporting more versions and environments increases testing and translation work. A narrow contract is easier to maintain but can exclude useful partners.",
      },
    },
    {
      id: "coexistence",
      name: "Coexistence",
      definition:
        "Workloads or components can share an environment without harmful interference.",
      related: [],
      parent: "compatibility-and-integration",
      lesson: {
        stakeholder:
          "Running the nightly export must not make the appointment service unusable.",
        requirement:
          "The export and appointment workloads must share the supported environment without violating their agreed service limits.",
        distinction:
          "Coexistence concerns interference while sharing resources. The workloads do not need to exchange information. Interoperability instead concerns whether systems exchange information and use it correctly.",
        questions: [
          "Which resources do the workloads share?",
          "What degradation is acceptable for each?",
          "Do startup and peak-load overlap count?",
        ],
        scenario: {
          source: "Scheduled export job",
          stimulus: "Starts while appointments are being booked",
          environment: "Both workloads share the reference database and host",
          artifact: "Appointment service and export worker",
          response: "Completes the export while preserving interactive service",
          measure:
            "Export finishes within one hour and appointment responses remain below two seconds at the 95th percentile throughout the agreed overlap test",
        },
        architecture:
          "Resource quotas, scheduling, connection limits, and isolation can keep one workload from starving another. Test contention on the resources actually shared.",
        tradeoff:
          "Stronger isolation can reserve resources that sit idle. Sharing more freely improves utilization but makes interference harder to predict.",
      },
    },
    {
      id: "interoperability",
      name: "Interoperability",
      definition:
        "Connected systems can exchange and correctly use each other’s information.",
      related: ["integrability", "backward-compatibility", "data-consistency"],
      parent: "compatibility-and-integration",
      lesson: {
        stakeholder:
          "The pharmacy and clinic must agree about the prescription they exchange.",
        requirement:
          "Connected systems must exchange prescription data and preserve its intended meaning.",
        distinction:
          "Delivering a message is only part of interoperability. The receiving system must be able to use its units, identifiers, and business meaning correctly. The effort needed to connect a new clinic is an integrability concern.",
        questions: [
          "Which systems and versions need to work together?",
          "What meaning must be preserved when data is translated?",
          "How are unknown codes and partial failures handled?",
        ],
        scenario: {
          source: "Clinic prescribing system",
          stimulus: "Sends a valid prescription with dosage units",
          environment:
            "Clinic and pharmacy use the supported interface versions",
          artifact: "Prescription exchange boundary",
          response:
            "Imports the prescription with its patient, medicine, and dosage meaning preserved",
          measure:
            "All supported dosage-unit cases in the agreed conformance suite retain equivalent meaning",
        },
        architecture:
          "Interoperability requirements can shape interface contracts and their versions, mappings between systems' meanings, shared identifiers, and compatibility tests.",
        tradeoff:
          "Strict validation can preserve meaning but reject messages from older systems. More permissive translation can hide information loss.",
      },
    },
    {
      id: "integrability",
      name: "Integrability",
      definition:
        "How much effort it takes to add a component and verify the assembled system, and how much the integration affects the system.",
      related: ["interoperability", "modifiability", "replaceability"],
      parent: "compatibility-and-integration",
      lesson: {
        stakeholder:
          "Bringing a new supplier feed online should not consume a whole release.",
        requirement:
          "A team must be able to incorporate a supplier feed and verify the assembled system with bounded effort and impact.",
        distinction:
          "Integrability concerns the work of adding a component to a system. Interoperability concerns whether connected components can exchange information and use it correctly. A requirement to use a particular message broker prescribes a solution.",
        questions: [
          "What variation between suppliers is expected?",
          "Does the effort include testing and deployment?",
          "Which existing consumers could the change affect?",
        ],
        scenario: {
          source: "Integration engineer",
          stimulus: "Adds a supplier conforming to the published feed contract",
          environment:
            "A test environment and representative feed samples are available",
          artifact: "Inventory ingestion system",
          response:
            "Incorporates the feed and passes the agreed integration checks",
          measure:
            "Within two engineer-days, without changing existing supplier adapters",
        },
        architecture:
          "To limit integration effort, architects may need to reconsider interface contracts, adapters and their contract tests, dependency management, and the environments used for integration.",
        tradeoff:
          "An adapter can keep changes within a small part of the system, at the cost of more code and translation work. A universal schema may force consumers to make costly compromises.",
      },
    },
    {
      id: "interaction-capability",
      name: "Interaction capability",
      definition:
        "How well the people a system is designed for can use it to accomplish their goals.",
      related: [],
      lesson: {
        stakeholder:
          "Operators need to finish a handover while wearing gloves, in a noisy room, with only brief access to the terminal.",
        requirement:
          "The supported operators must be able to complete the agreed handover tasks in their actual working conditions.",
        distinction:
          "Interaction capability covers several aspects of working with a system, including usability, learning, and accessibility. Providing a screen is a capability. Whether its intended users can work effectively through it is a quality concern.",
        questions: [
          "Who uses the system and under what conditions?",
          "Which tasks must they complete without help?",
          "Which physical, sensory, or language needs must be supported?",
        ],
        scenario: {
          source: "Shift operator",
          stimulus: "Records a handover at the shared terminal",
          environment:
            "Representative gloves, noise, and interruptions in a supervised study",
          artifact: "Handover interface",
          response: "Lets the operator review and submit the handover",
          measure:
            "At least 90% of representative participants complete all critical steps without assistance or a critical entry error",
        },
        architecture:
          "Interaction requirements can affect device support, input methods, workflow state, and how interruptions are handled. Test the complete task in representative conditions.",
        tradeoff:
          "An interface optimized for one working condition may be awkward in another. Supporting alternatives adds design and testing work.",
      },
    },
    {
      id: "usability",
      name: "Usability",
      definition:
        "How effectively and easily the intended users can use the system.",
      related: [],
      parent: "interaction-capability",
      lesson: {
        stakeholder:
          "Staff can find the refund screen, but too many need a supervisor to finish a refund.",
        requirement:
          "Trained counter staff must be able to complete routine refunds accurately and with acceptable effort.",
        distinction:
          "Usability concerns how effectively and easily the intended users perform their tasks. Learnability focuses on acquiring that ability. A function can be complete and correct while still being difficult to use.",
        questions: [
          "Which users and level of experience are assumed?",
          "What counts as success or an unacceptable error?",
          "How will time, effort, and user feedback be assessed?",
        ],
        scenario: {
          source: "Counter assistant",
          stimulus: "Processes a routine refund",
          environment: "After standard training, using representative orders",
          artifact: "Refund workflow",
          response: "Guides the assistant through a correct refund",
          measure:
            "At least 95% of participants complete the task without help, with no incorrect payment and a median completion time below two minutes",
        },
        architecture:
          "Task flow, response feedback, error recovery, and the consistency of shared interactions all contribute. Observe users performing the task rather than relying on feature counts.",
        tradeoff:
          "Extra guidance can help occasional users but slow experienced staff. Removing steps can reduce effort while also removing useful checks.",
      },
    },
    {
      id: "learnability",
      name: "Learnability",
      definition:
        "How much time and effort users need to learn to carry out their tasks.",
      related: [],
      parent: "usability",
      lesson: {
        stakeholder:
          "New volunteers get one short introduction before they have to check people in.",
        requirement:
          "New volunteers must learn the routine check-in tasks within the agreed training time.",
        distinction:
          "Learnability concerns the time and effort needed to acquire task competence. Ease of operation concerns repeated use after learning. An interface that experts operate quickly may still take weeks to learn.",
        questions: [
          "What prior knowledge can be assumed?",
          "What training and help are available?",
          "How will we check that learning lasts beyond the first attempt?",
        ],
        scenario: {
          source: "New volunteer",
          stimulus: "Learns attendee check-in",
          environment:
            "No previous product experience and a 15-minute introduction",
          artifact: "Check-in application and built-in help",
          response: "Enables the volunteer to perform the agreed routine tasks",
          measure:
            "At least 90% complete all five task types unaided after training and again the next day, without a critical record error",
        },
        architecture:
          "Consistent interaction patterns, realistic practice, and help available at the point of need can reduce learning effort. Keep training assumptions explicit in evaluation.",
        tradeoff:
          "Guided steps can help beginners while becoming repetitive for experienced users. Hidden shortcuts may improve expert speed without improving initial learning.",
      },
    },
    {
      id: "ease-of-operation",
      name: "Ease of operation",
      definition:
        "How much effort and control users need to carry out tasks during normal use.",
      related: [],
      parent: "usability",
      lesson: {
        stakeholder:
          "Experienced staff repeat the same six navigation steps for every parcel.",
        requirement:
          "Trained staff must complete the routine parcel-routing task with the agreed level of effort and control.",
        distinction:
          "Ease of operation focuses on carrying out tasks during normal use. Learnability focuses on learning them. Counting clicks can reveal unnecessary work, but fewer clicks alone does not establish a better task outcome.",
        questions: [
          "Which tasks are repeated most often?",
          "Where do users lose control or repeat information?",
          "Which input methods and shortcuts are needed?",
        ],
        scenario: {
          source: "Experienced depot clerk",
          stimulus: "Routes a parcel to its dispatch lane",
          environment: "A normal shift with barcode input available",
          artifact: "Parcel-routing interface",
          response:
            "Accepts the scan and lets the clerk confirm or correct the route",
          measure:
            "At least 95% of routine routing tasks finish within ten seconds, without re-entering scanned information or leaving the task view",
        },
        architecture:
          "Preserving task context and reusing validated input can remove repeated work. Reliable undo or correction paths help users keep control when a shortcut is wrong.",
        tradeoff:
          "Automation reduces routine effort but can make exceptional cases harder to handle. More shortcuts also create interaction patterns that need support and testing.",
      },
    },
    {
      id: "protection-from-user-error",
      name: "Protection from user error",
      definition:
        "How well the system prevents foreseeable user mistakes and limits their consequences.",
      related: [],
      parent: "usability",
      lesson: {
        stakeholder:
          "A misplaced tap must not send a payment to the wrong supplier.",
        requirement:
          "The payment workflow must prevent agreed foreseeable selection mistakes or allow correction before money is sent.",
        distinction:
          "User-error protection concerns mistakes people can reasonably make. Input validation addresses only some of them: a valid supplier identifier can still be the wrong choice. Security concerns unauthorized actions, which require a different analysis.",
        questions: [
          "Which mistakes occur in realistic use?",
          "When does an action become irreversible?",
          "What evidence shows that a warning changes the outcome?",
        ],
        scenario: {
          source: "Accounts clerk",
          stimulus: "Accidentally selects a similarly named supplier",
          environment: "A usability study with representative payment records",
          artifact: "Payment authorization workflow",
          response:
            "Makes the selected payee clear and allows correction before submission",
          measure:
            "Every planted wrong-payee case is blocked or corrected before release in the agreed study, with no payment sent to the unintended account",
        },
        architecture:
          "Validation at the action boundary, clear state transitions, and reversible drafts can limit consequences. A warning needs to appear before the irreversible action.",
        tradeoff:
          "Repeated confirmations can cause people to stop reading them. Automatic corrections may prevent common mistakes while introducing less obvious ones.",
      },
    },
    {
      id: "accessibility",
      name: "Accessibility and inclusivity",
      definition:
        "Intended users, including people using assistive technology, can use the system to achieve their goals.",
      related: [],
      parent: "interaction-capability",
      lesson: {
        stakeholder:
          "A student using a keyboard and screen reader needs to complete the same enrolment as everyone else.",
        requirement:
          "Students using the supported assistive technologies must be able to complete enrolment without a separate assisted process.",
        distinction:
          "Accessibility concerns whether people with differing needs can use the system. Passing an automated audit covers only some barriers. General usability results can hide problems affecting a smaller group of users.",
        questions: [
          "Which users, devices, and assistive technologies are in scope?",
          "What happens with zoom, keyboard input, and alternative announcements?",
          "Who will test the whole task with those access needs?",
        ],
        scenario: {
          source: "Student using a keyboard and screen reader",
          stimulus: "Enrols in a course and corrects a validation error",
          environment: "The agreed browser and screen-reader combinations",
          artifact: "Enrolment workflow",
          response:
            "Exposes controls, errors, and confirmation in an operable and understandable form",
          measure:
            "All critical task steps are completed without pointer input or sighted assistance in the agreed manual tests, with no lost focus or unannounced blocking error",
        },
        architecture:
          "Semantic components, focus management, and accessible state changes need to be part of shared interaction design. Test third-party controls and complete workflows as well as individual screens.",
        tradeoff:
          "Supporting several interaction methods increases testing work. A visual simplification can create an accessibility barrier if it removes information other users rely on.",
      },
    },
    {
      id: "understandability-of-system-outputs",
      name: "Understandability of system outputs",
      definition:
        "The people who use the results can understand what they mean and what they are based on in context.",
      related: [],
      parent: "interaction-capability",
      lesson: {
        stakeholder:
          "The results page has all the numbers, but supervisors cannot tell which jobs need attention.",
        requirement:
          "Supervisors must be able to interpret the reported job results and their basis well enough to choose the agreed next actions.",
        distinction:
          "This concern includes understanding results, units, uncertainty, and relevant context. Explainability focuses on how a result was reached. A result can be readable yet misleading because its time range or comparison basis is unclear.",
        questions: [
          "What action must the audience take from the result?",
          "Which units, time windows, and uncertainties matter?",
          "How will misunderstandings be detected?",
        ],
        scenario: {
          source: "Maintenance supervisor",
          stimulus: "Reviews the job-priority report",
          environment:
            "Representative cases, including incomplete and stale data",
          artifact: "Priority-report interface",
          response: "Communicates priority, its basis, and relevant limits",
          measure:
            "At least 90% of representative supervisors choose the intended action and correctly identify stale-data warnings in the agreed comprehension study",
        },
        architecture:
          "Output contracts may need units, timestamps, uncertainty, and evidence references alongside values. Presentation cannot recover context that upstream services discard.",
        tradeoff:
          "Extra context can help interpretation but overwhelm the audience. Progressive disclosure works only if essential warnings remain visible.",
      },
    },
    {
      id: "explainability",
      name: "Explainability",
      definition:
        "Information about how the system makes decisions helps its intended audience understand how it reached a result.",
      related: [
        "explanation-faithfulness",
        "interpretability",
        "human-oversight",
      ],
      parent: "understandability-of-system-outputs",
      lesson: {
        stakeholder:
          "Applicants need to understand why the system recommended a review.",
        requirement:
          "The intended audience must be able to understand how the recommendation was reached.",
        distinction:
          "Providing an explanation is a capability; how useful that explanation is to its audience is a quality concern. Faithfulness asks whether the explanation reflects what actually influenced the decision. An explanation can be easy to understand and still give the wrong reasons.",
        questions: [
          "Who needs the explanation and for what decision?",
          "What understanding must they demonstrate?",
          "Which details can be disclosed safely?",
        ],
        scenario: {
          source: "Permit applicant",
          stimulus: "Requests an explanation of a review recommendation",
          environment: "Applicant has no specialist model knowledge",
          artifact: "Recommendation explanation interface",
          response:
            "Explains the relevant factors using the applicant’s terminology",
          measure:
            "At least 85% of representative participants identify the main stated reason correctly in the agreed comprehension study",
        },
        architecture:
          "Design choices include what to record about decisions, how to generate and display explanations, and how to separate internal evidence from the explanation shown to its audience.",
        tradeoff:
          "More detail can make an explanation harder to understand or expose sensitive information. When simplifying an explanation, check that it still reflects the reasons behind the decision.",
      },
    },
    {
      id: "interpretability",
      name: "Interpretability",
      definition:
        "The intended audience can understand the meaning or basis of a result in its working context.",
      related: ["explainability"],
      parent: "understandability-of-system-outputs",
      lesson: {
        stakeholder:
          "A nurse needs to know what a high risk score means for this ward before acting on it.",
        requirement:
          "Ward staff must be able to interpret the score, its reference population, and its limits for the intended task.",
        distinction:
          "Interpretability here concerns the meaning or basis of a result in its working context. Explainability concerns how a result was reached. The terms overlap across sources, so agree on the audience and the understanding being tested.",
        questions: [
          "What does the score represent?",
          "Which reference population and time horizon apply?",
          "Which conclusions must users avoid drawing?",
        ],
        scenario: {
          source: "Ward nurse",
          stimulus: "Reads a patient risk score in a training exercise",
          environment:
            "Representative cases with the score's intended-use information available",
          artifact: "Risk-score display",
          response:
            "Communicates the score's meaning and limits in the ward context",
          measure:
            "At least 90% of participants correctly identify the predicted outcome, time horizon, and intended review action for each critical case",
        },
        architecture:
          "Preserve the model's intended use, version, and reference population with its output. Interface design and model documentation need a consistent account of what the result means.",
        tradeoff:
          "A simplified score can be easier to use while hiding variation and uncertainty. A detailed explanation may still fail if it uses concepts unfamiliar to its audience.",
      },
    },
    {
      id: "reliability",
      name: "Reliability",
      definition:
        "The system keeps behaving as required over time, under specified operating or failure conditions.",
      related: ["availability"],
      lesson: {
        stakeholder:
          "The service has to keep assigning jobs correctly throughout a shift, including the interruptions we know happen.",
        requirement:
          "The assignment service must maintain its required behavior over the agreed operating period and failure conditions.",
        distinction:
          "Reliability concerns behavior over time. Availability asks whether the service is ready when needed. A service may respond throughout a shift yet produce wrong assignments, so being reachable is not enough.",
        questions: [
          "Which behavior must continue to hold?",
          "How long is the observation period?",
          "Which faults and operating conditions are included?",
        ],
        scenario: {
          source: "Dispatch team",
          stimulus: "Uses the assignment service for a full shift",
          environment:
            "The agreed workload with scheduled dependency interruptions",
          artifact: "Assignment service",
          response:
            "Maintains assignment rules and reports any failed requests",
          measure:
            "Across the eight-hour qualification run, no duplicate active assignment occurs and at least 99.5% of valid requests complete correctly",
        },
        architecture:
          "Fault models, state invariants, dependency behavior, and long-running tests help connect a reliability goal to design choices. Separate correct completion from mere responsiveness.",
        tradeoff:
          "Retries can recover transient failures but also duplicate work unless operations are designed for them. Longer observation gives stronger evidence at greater test cost.",
      },
    },
    {
      id: "availability",
      name: "Availability",
      definition:
        "Whether the system is ready to provide the required service when it is needed.",
      related: [
        "recoverability",
        "fault-tolerance",
        "reliability",
        "deployability",
      ],
      parent: "reliability",
      lesson: {
        stakeholder:
          "Dispatchers need the assignment service throughout their shift.",
        requirement:
          "The assignment service must be ready for use during the agreed operating window.",
        distinction:
          "Availability asks whether the service is ready when needed. Fault tolerance asks whether it keeps working during a fault, while recoverability concerns restoring service after an interruption. Replication is one tactic that may help meet an availability requirement.",
        questions: [
          "What counts as usable service?",
          "What is the observation window?",
          "Do maintenance and dependency outages count?",
        ],
        scenario: {
          source: "Dispatcher",
          stimulus: "Requests a vehicle assignment",
          environment: "During the published monthly operating window",
          artifact: "Assignment service",
          response: "Accepts and completes a valid assignment request",
          measure:
            "Service is usable for at least 99.9% of the window, including planned maintenance",
        },
        architecture:
          "Meeting an availability target may require isolating failures, reviewing dependencies, checking service health, adding redundancy, and deciding who handles operational failures.",
        tradeoff:
          "Redundancy can keep a service ready for use, but it costs more and introduces ways for the system to fail. Switching too readily to a standby can leave state inconsistent or cause duplicate work.",
      },
    },
    {
      id: "faultlessness",
      name: "Faultlessness",
      definition:
        "The system performs as required without failures under normal operating conditions.",
      related: [],
      parent: "reliability",
      lesson: {
        stakeholder:
          "Under an ordinary working day, the stock service should not crash or corrupt a stock movement.",
        requirement:
          "The stock service must perform its required operations without failure under the defined normal conditions.",
        distinction:
          "Faultlessness concerns failures during normal operation. Fault tolerance concerns operation while a fault is present. A failure-free test run provides evidence for the tested conditions, not proof that the system has no defects.",
        questions: [
          "What counts as normal operation?",
          "Which failures are observable at the service boundary?",
          "What duration and workload give useful evidence?",
        ],
        scenario: {
          source: "Warehouse test operator",
          stimulus: "Runs the representative daily stock workload",
          environment:
            "Supported configuration with dependencies operating normally",
          artifact: "Stock-movement service",
          response: "Processes movements correctly without interruption",
          measure:
            "No crashes, lost committed movements, or incorrect balances occur across one million benchmark operations",
        },
        architecture:
          "Clear invariants, bounded resource use, and careful error handling can prevent failures in expected conditions. Observe correctness as well as process health during sustained tests.",
        tradeoff:
          "Defensive checks can catch defects early while adding runtime cost. Passing a finite workload cannot establish a zero failure rate in every future use.",
      },
    },
    {
      id: "fault-tolerance",
      name: "Fault tolerance",
      definition:
        "The system keeps behaving as required while a fault is present.",
      related: ["availability", "recoverability", "robustness"],
      parent: "reliability",
      lesson: {
        stakeholder: "One failed sensor must not stop temperature monitoring.",
        requirement:
          "Monitoring must continue to provide acceptable readings while a single sensor is unavailable.",
        distinction:
          "Fault tolerance keeps the service running during a fault; recoverability restores it after it stops. Requiring a second sensor prescribes a mechanism. It leaves open what readings are acceptable while a sensor has failed.",
        questions: [
          "Which faults must the system tolerate?",
          "What degraded behavior is acceptable?",
          "How long must continued operation last?",
        ],
        scenario: {
          source: "Field sensor",
          stimulus: "Stops reporting",
          environment: "Other sensors and the network operate normally",
          artifact: "Temperature monitoring service",
          response:
            "Continues publishing zone readings marked with their degraded status",
          measure:
            "Publishes at least once per minute for one hour while one sensor remains unavailable",
        },
        architecture:
          "Fault-tolerance requirements can affect redundancy, fault isolation, quorum rules, how the system operates with reduced capability, and how it detects stale inputs.",
        tradeoff:
          "Masking the effects of a fault can hide signs that equipment is deteriorating. Redundant components may still fail for the same reason.",
      },
    },
    {
      id: "recoverability",
      name: "Recoverability",
      definition:
        "How well the system restores required service or work state after an interruption.",
      related: ["availability", "fault-tolerance", "deletion-effectiveness"],
      parent: "reliability",
      lesson: {
        stakeholder:
          "If the tablet dies, staff must not repeat the whole inspection.",
        requirement:
          "After an application crash, the inspector must be able to restore the agreed amount of inspection work within a stated time.",
        distinction:
          "Saving and reopening work is a capability that can help recovery. A recoverability requirement specifies how well the system must restore that work or its service. Fault tolerance concerns keeping it running while a fault is present.",
        questions: [
          "Which interruptions are in scope?",
          "How much work may be lost?",
          "Who performs recovery and when does the clock start?",
        ],
        scenario: {
          source: "Application process",
          stimulus: "Crashes during an inspection",
          environment:
            "Device storage remains readable; network is unavailable",
          artifact: "Inspection application and local work state",
          response:
            "Restores the inspection when the inspector restarts the application",
          measure:
            "Resume within two minutes of restart, losing no more than the last completed field",
        },
        architecture:
          "Recovery targets can shape which state must survive a crash, when to save checkpoints, how to group writes into transactions, and how to restore and test the recovered system.",
        tradeoff:
          "Saving work durably more often can reduce losses, but uses more energy and adds storage cost. Teams also need rules for retaining backups and tests that show they can restore them.",
      },
    },
    {
      id: "robustness",
      name: "Robustness",
      definition:
        "Required output quality or behavior stays acceptable as inputs or operating conditions degrade.",
      related: ["accuracy", "fault-tolerance"],
      parent: "reliability",
      lesson: {
        stakeholder:
          "Blurred labels are normal in the depot; recognition should get less certain without becoming dangerously wrong.",
        requirement:
          "Label recognition must remain within agreed quality limits as image conditions degrade over the supported range.",
        distinction:
          "Robustness tests what happens as inputs or conditions worsen. Fault tolerance concerns behavior while a specified fault is present. Average accuracy on clean images says little about performance on blurred or poorly lit labels.",
        questions: [
          "Which kinds and degrees of degradation are expected?",
          "What errors are unacceptable?",
          "When should the system request manual review?",
        ],
        scenario: {
          source: "Depot camera",
          stimulus:
            "Supplies labels with the agreed blur and lighting variations",
          environment:
            "The supported camera range and representative parcel labels",
          artifact: "Label-recognition service",
          response:
            "Returns a usable reading or requests review when uncertain",
          measure:
            "Within each agreed degradation band, at least 90% of labels are read correctly and no more than 0.1% receive an incorrect automatic routing decision",
        },
        architecture:
          "Input-quality checks, fallback paths, and evaluation sets covering degradation can shape the design. Measure errors separately from cases sent for review.",
        tradeoff:
          "Sending more cases for review can reduce automatic errors while increasing operator work. Training for some degradations may not improve behavior on others.",
      },
    },
    {
      id: "security",
      name: "Security",
      definition:
        "Protection against unauthorized access, modification, or disruption.",
      related: ["privacy"],
      lesson: {
        stakeholder:
          "People without the right permissions must not read case files, change decisions, or stop staff from doing their work.",
        requirement:
          "The case service must protect the agreed information and operations from unauthorized access, change, and disruption.",
        distinction:
          "Security covers several outcomes, including confidentiality, integrity, and availability under hostile conditions. Requiring a named security product prescribes a technical solution. Privacy also considers whether authorized uses of information are appropriate.",
        questions: [
          "Which assets and actions need protection?",
          "Who may do what, and under which conditions?",
          "Which threats and residual risks are in scope?",
        ],
        scenario: {
          source: "Caller without case access",
          stimulus: "Requests or attempts to change a restricted case",
          environment: "The service is operating with the agreed access policy",
          artifact: "Case API and data boundary",
          response:
            "Rejects the unauthorized requests without exposing case content or changing state",
          measure:
            "All forbidden cases in the agreed access-control suite are rejected, no restricted fields appear in responses, and authorized control requests still succeed",
        },
        architecture:
          "Trust boundaries, least privilege, authorization checks, and operational controls need to match the threat model. This access-control example covers only part of the broader security requirement.",
        tradeoff:
          "Stricter controls can add latency and recovery work for legitimate users. A passing test suite provides bounded evidence and needs ongoing review as the system changes.",
      },
    },
    {
      id: "confidentiality",
      name: "Confidentiality",
      definition:
        "Only the intended, authorized audience can access the information.",
      related: [],
      parent: "security",
      lesson: {
        stakeholder:
          "Only the care team assigned to a patient should see that patient's notes.",
        requirement:
          "Patient notes must remain accessible only to their currently authorized audience through the paths in scope.",
        distinction:
          "Confidentiality concerns who can learn protected information. Authorization determines which actions are permitted. A permission check on the main screen is insufficient if exports, logs, or error messages reveal the same content.",
        questions: [
          "Who is an authorized audience at each point in time?",
          "Which copies and output paths are covered?",
          "How quickly must access changes take effect?",
        ],
        scenario: {
          source: "Staff member outside the assigned care team",
          stimulus: "Requests notes through a supported viewing or export path",
          environment: "The current care-team policy has been loaded",
          artifact: "Notes service and its outputs",
          response: "Withholds protected notes",
          measure:
            "No note content appears in any response, export, or application log for the forbidden cases in the agreed test set",
        },
        architecture:
          "Central policy enforcement, controlled exports, and log redaction can close unintended disclosure paths. Review data copies and caches as well as primary storage.",
        tradeoff:
          "Narrow access protects information but can complicate urgent handovers. Any emergency access path needs its own policy and review.",
      },
    },
    {
      id: "integrity",
      name: "Integrity",
      definition:
        "The system protects authorized information or state from unauthorized changes.",
      related: [],
      parent: "security",
      lesson: {
        stakeholder:
          "An approved amount must not change unless someone authorized makes and records that change.",
        requirement:
          "Approved payment state must be protected from unauthorized modification across the supported update paths.",
        distinction:
          "Integrity concerns unauthorized changes to information or state. Functional correctness concerns agreement with domain rules. An authorized but mistaken amount can be a correctness problem even when access controls work as intended.",
        questions: [
          "Which state changes require authorization?",
          "Which background jobs and import paths can modify it?",
          "How are unauthorized changes prevented or detected?",
        ],
        scenario: {
          source: "User without approval-edit permission",
          stimulus: "Submits a change to an approved amount",
          environment:
            "The payment is already approved and current policy is active",
          artifact: "Payment record and update API",
          response: "Rejects the change and retains the approved state",
          measure:
            "All forbidden update cases leave the stored amount and approval state unchanged and create no downstream payment instruction",
        },
        architecture:
          "Enforce permissions and invariants where writes commit. Separate duties and protected audit records can help reviewers investigate changes across multiple write paths.",
        tradeoff:
          "Additional checks can slow bulk corrections and require explicit administrative workflows. Recording a change does not itself prevent an unauthorized one.",
      },
    },
    {
      id: "authenticity",
      name: "Authenticity",
      definition:
        "Evidence establishes that an entity or message comes from the source it claims.",
      related: [],
      parent: "security",
      lesson: {
        stakeholder:
          "Before we act on a supplier update, we need evidence that it really came from that supplier.",
        requirement:
          "The service must establish the claimed origin of supported supplier messages before accepting them.",
        distinction:
          "Authenticity concerns the claimed source of an entity or message. Authorization asks whether that source may perform the action. A genuine message can still contain an error or request an action its sender is not permitted to take.",
        questions: [
          "Whose identity or message origin must be established?",
          "Which established identity mechanism is trusted?",
          "What happens when credentials are revoked or cannot be checked?",
        ],
        scenario: {
          source: "Unrecognized sender",
          stimulus:
            "Submits an update claiming to be from an enrolled supplier",
          environment:
            "Supplier identities and current trust settings are configured",
          artifact: "Supplier-message intake",
          response:
            "Checks origin through the established identity service before accepting the update",
          measure:
            "Every unsupported-origin case in the agreed identity test set is rejected before it changes inventory; enrolled authorized controls are accepted",
        },
        architecture:
          "Use established identity libraries and define trust configuration, credential rotation, and failure handling. Keep origin checks separate from permission and content checks.",
        tradeoff:
          "Depending on a live identity service can affect availability. Accepting cached identity information creates a period during which a recent revocation may not be known.",
      },
    },
    {
      id: "security-accountability",
      name: "Accountability for security-relevant actions",
      definition:
        "Security-relevant actions can be traced to the people or systems responsible for them.",
      related: [],
      parent: "security",
      lesson: {
        stakeholder:
          "When an access rule changes, we need to know which person or service made the change.",
        requirement:
          "Security-relevant changes must be attributable to the responsible identity with enough context for the agreed review.",
        distinction:
          "Accountability links actions to responsible identities. Auditability concerns reconstructing what happened more broadly. A shared administrator account may record an account name without identifying the person responsible.",
        questions: [
          "Which actions need attribution?",
          "How are human and service identities distinguished?",
          "Who can review the records and how long are they retained?",
        ],
        scenario: {
          source: "Authorized administrator",
          stimulus: "Changes a case-access rule",
          environment: "Individual administrator authentication is active",
          artifact: "Policy service and security event record",
          response: "Records the responsible identity and the policy change",
          measure:
            "Every committed policy change in the agreed test sequence has one attributable actor, timestamp, target, and before-and-after policy reference",
        },
        architecture:
          "Propagate trustworthy actor context through service calls and protect the event records. Attribute automated work to its service identity and retain the initiating actor when relevant.",
        tradeoff:
          "Detailed attribution supports investigation but collects sensitive operational information. Retention and reviewer access need explicit limits.",
      },
    },
    {
      id: "non-repudiation",
      name: "Non-repudiation",
      definition:
        "Evidence can establish that an action or event occurred and who or what performed it.",
      related: [],
      parent: "security",
      lesson: {
        stakeholder:
          "If a supplier later disputes an acceptance, we need evidence of what was accepted and by whom.",
        requirement:
          "The acceptance process must retain verifiable evidence of the action, its actor, and the accepted terms for the agreed dispute period.",
        distinction:
          "Non-repudiation concerns evidence supporting that an action occurred and who performed it. Authentication at sign-in alone may not establish which terms were accepted. Whether evidence satisfies a legal standard requires separate judgment.",
        questions: [
          "Which action and exact content could be disputed?",
          "What evidence must an independent reviewer be able to verify?",
          "Which retention and trust assumptions apply?",
        ],
        scenario: {
          source: "Supplier representative",
          stimulus: "Accepts a revised delivery agreement",
          environment:
            "The approved acceptance process and identity controls are in use",
          artifact: "Acceptance record and retained evidence package",
          response:
            "Binds the actor, action, time, and exact agreement version in reviewable evidence",
          measure:
            "For every acceptance in the agreed audit sample, the reviewer can verify the actor and accepted version using the retained package without relying on a mutable screen",
        },
        architecture:
          "Established evidence and identity services, protected records, and stable document versions can support later verification. Specify how evidence remains usable when systems and credentials change.",
        tradeoff:
          "Long retention improves dispute evidence while increasing privacy and storage obligations. Technical evidence alone cannot settle every dispute about authority or intent.",
      },
    },
    {
      id: "resistance-to-attack",
      name: "Resistance to attack",
      definition:
        "The system's required protections keep working under specified attacks and conditions.",
      related: [],
      parent: "security",
      lesson: {
        stakeholder:
          "Repeated forbidden requests must not disable the service for authorized staff.",
        requirement:
          "The service must preserve its agreed protections and legitimate service level under the specified abusive request load.",
        distinction:
          "Resistance to attack concerns behavior under defined adversarial conditions. A general availability target may describe ordinary load only. A requirement to install a particular filtering product prescribes a mechanism.",
        questions: [
          "Which abusive actions and rates are in scope?",
          "Which legitimate work must continue?",
          "Where is overload rejected and how is recovery checked?",
        ],
        scenario: {
          source: "Synthetic unauthorized client",
          stimulus: "Sends repeated forbidden requests at the agreed test rate",
          environment:
            "An isolated test environment with a representative legitimate workload",
          artifact: "Public API and resource controls",
          response:
            "Rejects forbidden work while continuing authorized requests",
          measure:
            "During the 15-minute bounded-load test, no protected state changes and at least 99% of authorized control requests complete within two seconds",
        },
        architecture:
          "Bounded queues, quotas, request validation, and resource isolation can prevent rejected work from consuming all capacity. The test provides evidence only for the stated load and actions.",
        tradeoff:
          "Strict limits can reject legitimate bursts or clients behind a shared network. Reserving capacity for trusted work requires reliable ways to identify it.",
      },
    },
    {
      id: "maintainability",
      name: "Maintainability",
      definition:
        "How much effort it takes to investigate, change, and verify a system, and how effectively that work can be done.",
      related: [],
      lesson: {
        stakeholder:
          "A small policy change takes days because nobody can tell what it will affect or how to check it.",
        requirement:
          "The team must be able to investigate, implement, and verify the agreed kinds of change within acceptable effort and risk.",
        distinction:
          "Maintainability includes understanding problems, changing the system, and checking the result. Modifiability focuses on the change itself; testability focuses on verification. A project deadline states a business constraint, even if poor maintainability makes it hard to meet.",
        questions: [
          "Which recurring changes and investigations matter?",
          "What experience and documentation can the maintainer rely on?",
          "Does the effort estimate include verification and release?",
        ],
        scenario: {
          source: "Maintainer familiar with the product",
          stimulus: "Changes an eligibility policy",
          environment:
            "The agreed development environment, documentation, and test data are available",
          artifact: "Eligibility service and its verification tools",
          response:
            "Supports impact analysis, implementation, and verification of the change",
          measure:
            "Each agreed representative policy change is diagnosed, implemented, and verified within three engineer-days without changing unrelated behavior",
        },
        architecture:
          "Module responsibilities, dependency visibility, diagnostic evidence, and verification support all affect maintenance effort. Evaluate realistic changes across that whole path.",
        tradeoff:
          "More tooling and documentation take effort to maintain. A design that makes one family of changes easy may make another harder.",
      },
    },
    {
      id: "modifiability",
      name: "Modifiability",
      definition:
        "How much effort a system change takes, how much of the system it affects, or how much risk it introduces.",
      related: ["integrability", "backward-compatibility"],
      parent: "maintainability",
      lesson: {
        stakeholder:
          "Adding a new fee band should not require changes to booking, invoicing, and reporting all at once.",
        requirement:
          "The agreed fee-policy changes must be possible within bounded effort and scope while preserving unrelated behavior.",
        distinction:
          "Modifiability concerns the effort, reach, and risk of a change. A request to add a new fee band is a capability change. Its expected implementation effort and effects on other parts are modifiability concerns.",
        questions: [
          "Which variations in policy are expected?",
          "Which components and consumers may change?",
          "What regression evidence is required?",
        ],
        scenario: {
          source: "Policy maintainer",
          stimulus: "Adds an agreed fee band",
          environment:
            "The existing booking and invoicing interfaces remain supported",
          artifact: "Fee-policy implementation",
          response:
            "Accommodates the new band without edits to unrelated consumers",
          measure:
            "The change and its verification take at most one engineer-day, affect only the policy module and its tests, and preserve the existing contract suite",
        },
        architecture:
          "Encapsulating likely variation and keeping contracts stable can limit change propagation. Use representative change exercises to test whether the boundaries actually help.",
        tradeoff:
          "Configurable rules can make expected changes easier but add validation and operational complexity. Generalizing for every imaginable change can cost more than it saves.",
      },
    },
    {
      id: "analysability",
      name: "Analysability",
      definition:
        "The available evidence helps people investigate system behavior and determine the cause or impact of a problem.",
      related: [],
      parent: "maintainability",
      lesson: {
        stakeholder:
          "When a booking vanishes, support needs to find where it stopped without reading every service's source code.",
        requirement:
          "Support engineers must be able to locate the cause and affected scope of the agreed booking failures using available evidence.",
        distinction:
          "Analysability concerns investigating behavior and understanding a problem's cause or impact. Observability concerns what operating conditions can be inferred from outputs. More logs help only if they answer the investigation's questions.",
        questions: [
          "Which incidents must support diagnose?",
          "What access and background knowledge do they have?",
          "Which evidence identifies cause and affected users?",
        ],
        scenario: {
          source: "On-call support engineer",
          stimulus: "Investigates a booking that failed to reach invoicing",
          environment:
            "The incident has been reproduced with one of the agreed fault cases",
          artifact: "Booking pipeline and diagnostic records",
          response: "Exposes the failed step and affected booking identifiers",
          measure:
            "In each diagnostic exercise, the engineer identifies the injected cause and affected scope within 15 minutes without accessing customer message bodies",
        },
        architecture:
          "Consistent identifiers, meaningful error states, dependency information, and documented investigation paths can reduce diagnosis time. Retain enough evidence to distinguish plausible causes.",
        tradeoff:
          "Detailed diagnostics consume storage and can expose sensitive information. Summaries reduce volume but may remove evidence needed for an unusual incident.",
      },
    },
    {
      id: "modularity",
      name: "Modularity",
      definition:
        "Changes to one part have limited unintended effects on other parts.",
      related: [],
      parent: "maintainability",
      lesson: {
        stakeholder:
          "Replacing the tax calculation should not make unrelated screens stop working.",
        requirement:
          "Changes inside the tax module must have bounded effects on consumers that use its supported contract.",
        distinction:
          "Modularity concerns how changes and responsibilities are contained. A diagram with many boxes does not establish independence. Modifiability measures the effort or risk of a change and can benefit from modularity.",
        questions: [
          "Which responsibility belongs behind the boundary?",
          "Which dependencies and assumptions cross it?",
          "What evidence shows that unrelated behavior is preserved?",
        ],
        scenario: {
          source: "Tax-module maintainer",
          stimulus: "Replaces an internal calculation implementation",
          environment:
            "The public contract and agreed tax semantics are unchanged",
          artifact: "Tax module and its consumers",
          response:
            "Allows the replacement without propagating internal changes",
          measure:
            "No consumer source changes are needed, and all existing consumer contract tests pass for the replacement",
        },
        architecture:
          "Hide internal representations, make dependencies explicit, and keep responsibilities coherent. Shared mutable state and undocumented data assumptions can undermine an apparent boundary.",
        tradeoff:
          "A boundary can add translation and coordination costs. Cutting a system into too many small modules may make a simple task span many contracts.",
      },
    },
    {
      id: "reusability",
      name: "Reusability",
      definition:
        "An asset can be used in more than one system or for more than one purpose without exceeding the acceptable effort to adapt it.",
      related: [],
      parent: "maintainability",
      lesson: {
        stakeholder:
          "The second service should be able to use the address validator without bringing the whole booking application with it.",
        requirement:
          "The address-validation asset must support the agreed consumers with acceptable adaptation effort.",
        distinction:
          "Reusability concerns using an asset for another system or purpose. Modularity concerns containing responsibilities and change. Copying code into a second service creates another copy to maintain; it does not establish that the asset is easy to reuse.",
        questions: [
          "Which specific consumers need the asset?",
          "What assumptions must vary between them?",
          "Who owns compatibility and future changes?",
        ],
        scenario: {
          source: "Team building the returns service",
          stimulus: "Adopts the existing address validator",
          environment:
            "The returns service has a different user interface and persistence layer",
          artifact: "Address-validation library",
          response:
            "Provides the required checks through its supported interface",
          measure:
            "The team integrates it within one engineer-day without importing booking UI or persistence code, and both consumers pass their agreed validation cases",
        },
        architecture:
          "A small public interface and explicit dependencies can make concrete reuse practical. Extract shared code when actual consumers reveal which behavior is stable.",
        tradeoff:
          "Supporting several consumers creates compatibility obligations. A generalized API can become harder for every consumer than a focused implementation would be.",
      },
    },
    {
      id: "testability",
      name: "Testability",
      definition:
        "How easily people can control and observe system behavior to check that it works as required.",
      related: ["reproducibility"],
      parent: "maintainability",
      lesson: {
        stakeholder:
          "We need to check what happens after a clock change without waiting until next month.",
        requirement:
          "The agreed time-dependent behavior must be controllable and observable well enough to verify it repeatably.",
        distinction:
          "Testability concerns the ease of setting up conditions and observing behavior. Correctness concerns whether the behavior meets its rules. Reproducibility concerns obtaining equivalent results again; a reproducible failure can still be difficult to diagnose or test.",
        questions: [
          "Which inputs, clocks, and failures need control?",
          "What result provides an independent correctness check?",
          "Can tests use the public interface without reaching into internals?",
        ],
        scenario: {
          source: "Test engineer",
          stimulus: "Checks expiry across a month boundary",
          environment: "An isolated test environment with a controllable clock",
          artifact: "Subscription-expiry service",
          response:
            "Allows the boundary condition to be exercised and its public outcome observed",
          measure:
            "All agreed boundary cases run in under one minute without wall-clock waiting or direct edits to internal state",
        },
        architecture:
          "Inject clocks and external dependencies at clear boundaries. Stable public outcomes and deterministic fixtures reduce the need for fragile tests of implementation details.",
        tradeoff:
          "Extra control points can complicate production code if exposed too broadly. Replacing every collaborator with a mock can produce fast tests that miss real integration failures.",
      },
    },
    {
      id: "flexibility",
      name: "Flexibility",
      definition:
        "A system can adapt to changes in its environment, workload, or components.",
      related: [],
      lesson: {
        stakeholder:
          "We expect workloads and delivery partners to change; each change should not force a rebuild of the whole service.",
        requirement:
          "The system must accommodate the agreed environmental, workload, and component variations with bounded disruption.",
        distinction:
          "Flexibility is a broad heading for accommodating change. Portability, scalability, and replaceability describe different kinds of variation. A general promise to be flexible needs concrete change cases before it can guide design.",
        questions: [
          "Which changes are actually expected?",
          "What may remain fixed?",
          "What effort, downtime, and behavior limits apply to each change?",
        ],
        scenario: {
          source: "Operations team",
          stimulus:
            "Moves a regional workload to a supported partner environment",
          environment:
            "The destination meets the published deployment contract",
          artifact: "Delivery service",
          response:
            "Adapts configuration and operation while preserving supported workflows",
          measure:
            "Each agreed environment-change exercise completes within one working day with no source changes to delivery rules and no loss of committed jobs",
        },
        architecture:
          "Make the expected dimensions of variation explicit. Configuration boundaries and stable component contracts can help when they match those variations.",
        tradeoff:
          "Every supported variation expands the test space. Flexibility for hypothetical environments may add complexity without helping any current user.",
      },
    },
    {
      id: "portability",
      name: "Portability",
      definition:
        "Software keeps behaving as required when moved to a different execution environment.",
      related: [],
      parent: "flexibility",
      lesson: {
        stakeholder:
          "We need to move the processing service to another supported host without changing what its results mean.",
        requirement:
          "The service must preserve agreed behavior when moved between the specified execution environments.",
        distinction:
          "Portability concerns moving software between environments. Installability concerns getting it installed or removed. Naming a required platform is a technical constraint; preserving behavior across several platforms is a quality concern.",
        questions: [
          "Which source and destination environments are supported?",
          "Which differences in behavior are acceptable?",
          "What operating-system, hardware, and service assumptions exist?",
        ],
        scenario: {
          source: "Platform engineer",
          stimulus:
            "Moves a document processor between two supported Linux hosts",
          environment:
            "The same input corpus and declared external services are available",
          artifact: "Document-processing service",
          response:
            "Runs with environment-specific configuration and preserves required results",
          measure:
            "No application source changes are needed and all 300 agreed behavioral conformance cases pass on both hosts",
        },
        architecture:
          "Isolate environment-specific adapters and declare runtime dependencies. Packaging alone does not remove assumptions about filesystems, locale, or external services.",
        tradeoff:
          "Avoiding platform-specific features can limit performance or operating convenience. Supporting more environments adds a continuing compatibility test burden.",
      },
    },
    {
      id: "scalability",
      name: "Scalability",
      definition:
        "Required service levels hold as workload or system size grows.",
      related: ["performance"],
      parent: "flexibility",
      lesson: {
        stakeholder:
          "If the number of tracking events grows fivefold, adding processing capacity should keep the delay under control.",
        requirement:
          "The event service must preserve its agreed service levels across the stated workload growth and supported capacity changes.",
        distinction:
          "Scalability describes behavior as workload or system size grows. Capacity is the supported limit of one configuration. Adding machines is a tactic; the required service level and growth range define the outcome.",
        questions: [
          "Which workload dimensions grow?",
          "How much additional capacity may be added?",
          "What delay, error, and cost limits must still hold?",
        ],
        scenario: {
          source: "Fleet telemetry devices",
          stimulus:
            "Increase the sustained event rate from 1,000 to 5,000 events per second",
          environment:
            "Workers may increase from two to ten while the representative event mix stays fixed",
          artifact: "Telemetry-processing service",
          response:
            "Processes the larger workload within the required service levels",
          measure:
            "At every agreed load step, 99% of accepted events become queryable within five seconds and fewer than 0.1% fail processing",
        },
        architecture:
          "Partitioning, shared state, coordination, and dependency limits determine whether added capacity helps. Measure several load steps rather than extrapolating from one configuration.",
        tradeoff:
          "Partitioning can spread work but complicate cross-partition queries and ordering. More capacity may yield progressively smaller gains at a shared bottleneck.",
      },
    },
    {
      id: "replaceability",
      name: "Replaceability",
      definition:
        "A component can be replaced while preserving required behavior and limiting impact on its consumers.",
      related: ["integrability"],
      parent: "flexibility",
      lesson: {
        stakeholder:
          "We need to change the address lookup provider without rewriting every service that uses it.",
        requirement:
          "A supported lookup provider must be replaceable within agreed effort and consumer-impact limits while preserving required behavior.",
        distinction:
          "Replaceability concerns substituting a component. Interoperability concerns exchanging and using information; integrability concerns incorporating components. Matching endpoint names alone does not establish equivalent behavior.",
        questions: [
          "Which behavior must a replacement preserve?",
          "Which data and operational assumptions tie consumers to the current provider?",
          "What migration and fallback work is allowed?",
        ],
        scenario: {
          source: "Integration maintainer",
          stimulus: "Replaces the address lookup provider",
          environment: "Both providers support the agreed address coverage",
          artifact: "Lookup adapter and consumer-facing interface",
          response:
            "Uses the replacement while preserving consumer expectations",
          measure:
            "The switch takes at most two engineer-days, requires no consumer source changes, and passes every agreed address and error-semantics case",
        },
        architecture:
          "A consumer-owned contract, adapters, and explicit error semantics can contain provider differences. Include data migration and operational behavior in the replacement exercise.",
        tradeoff:
          "A common contract may omit useful provider-specific features. Keeping several providers interchangeable creates testing and maintenance costs.",
      },
    },
    {
      id: "deployment-and-operation",
      name: "Deployment and operation",
      definition:
        "How software is released and how people understand its behavior once it is running.",
      related: [],
      lesson: {
        stakeholder:
          "We need to release an update, know whether it is working, and have a clear response if it is not.",
        requirement:
          "The service must support the agreed release, observation, and operational-response tasks within their stated limits.",
        distinction:
          "This heading groups concerns about releasing and running software. Deployability, observability, and rollback need their own outcomes. A project delivery date does not specify how the running service should be updated.",
        questions: [
          "Who performs each release and operational task?",
          "Which evidence establishes that a release is healthy?",
          "When should an operator pause, retry, or restore an earlier version?",
        ],
        scenario: {
          source: "Release operator",
          stimulus:
            "Introduces a version that fails an agreed health criterion",
          environment: "A controlled rehearsal with a representative workload",
          artifact: "Service, release pipeline, and operational views",
          response:
            "Exposes the failed criterion and supports the documented recovery action",
          measure:
            "The operator identifies the failed criterion within five minutes and restores the required service within fifteen minutes without losing committed records",
        },
        architecture:
          "Release state, health evidence, and recovery controls need to agree about which version is active. Rehearse the whole path rather than evaluating deployment tooling alone.",
        tradeoff:
          "More release safeguards can lengthen the path to production. Faster automation can propagate a mistake further unless stopping and recovery are reliable.",
      },
    },
    {
      id: "deployability",
      name: "Deployability",
      definition:
        "How much effort and time it takes to release a system or content update, or how much the release affects service.",
      related: ["rollback", "availability", "backward-compatibility"],
      parent: "deployment-and-operation",
      lesson: {
        stakeholder:
          "We need to release a model update without interrupting the overnight team.",
        requirement:
          "A release must reach its target environment within agreed effort, duration, and service-impact limits.",
        distinction:
          "Deployability concerns releasing software into operation. A project delivery deadline is a business constraint. Rollback is a capability that can support deployment, while requiring a particular deployment tool is a technical constraint.",
        questions: [
          "When do we consider a release complete?",
          "How much service interruption is acceptable?",
          "Are data migration, verification, and rollback included?",
        ],
        scenario: {
          source: "Release operator",
          stimulus: "Deploys an approved model package",
          environment:
            "Normal overnight workload; package has passed pre-release checks",
          artifact: "Prediction service and deployment pipeline",
          response:
            "Activates the package and verifies required service behavior",
          measure:
            "Completes within ten minutes with no more than thirty seconds of unavailable service",
        },
        architecture:
          "Release requirements can affect what is deployed together, which versions must work together, how health is checked, and how migrations and rollback work.",
        tradeoff:
          "Running versions in parallel uses resources and makes it harder to keep state compatible between them. Fast rollback may require keeping data in a form that older versions can still use.",
      },
    },
    {
      id: "installability",
      name: "Installability",
      definition:
        "How much effort it takes to install or remove a system in its intended environment, and how reliably the process succeeds.",
      related: [],
      parent: "deployability",
      lesson: {
        stakeholder:
          "A site technician should be able to install the local agent without a developer joining the call.",
        requirement:
          "A trained technician must be able to install and remove the agent in the supported environment within agreed effort and success limits.",
        distinction:
          "Installability concerns getting software into or out of its intended environment. Deployability also considers releasing updates and their service impact. A prescribed installer is a technical choice, not an installation outcome.",
        questions: [
          "Which environments and permissions are assumed?",
          "What counts as a successful installation or removal?",
          "What should remain after removal, especially user data?",
        ],
        scenario: {
          source: "Site technician",
          stimulus: "Installs the agent on a supported clean workstation",
          environment:
            "Published prerequisites and normal site permissions are available",
          artifact: "Agent package and installation process",
          response: "Installs, configures, and verifies the agent",
          measure:
            "At least 19 of 20 representative installations finish within fifteen minutes without developer assistance; all required post-install checks pass",
        },
        architecture:
          "Explicit prerequisites, repeatable installation steps, useful diagnostics, and safe cleanup reduce installation failures. Test upgrades and removal separately from a clean install.",
        tradeoff:
          "Bundling prerequisites simplifies installation but increases package size and update responsibilities. Automatic cleanup can be harmful if ownership of retained data is unclear.",
      },
    },
    {
      id: "rollback",
      name: "Rollback capability",
      definition:
        "An earlier system, model, or content release can be restored within acceptable limits on effort and service impact.",
      related: ["deployability"],
      parent: "deployability",
      lesson: {
        stakeholder:
          "If the new catalogue release is wrong, we need the previous one back before the shop opens.",
        requirement:
          "The previous catalogue release must be restorable within agreed time, effort, and service-impact limits.",
        distinction:
          "Rollback restores an earlier release. Recovery may restore service by other means. Restarting an old executable is insufficient if its stored data is no longer compatible with that version.",
        questions: [
          "Which releases and data changes must be reversible?",
          "What happens to work committed after the release?",
          "How will the restored version be verified?",
        ],
        scenario: {
          source: "Catalogue operator",
          stimulus: "Requests restoration after a failed release check",
          environment: "New orders have been committed since the release",
          artifact: "Catalogue service and versioned content",
          response:
            "Restores the previous catalogue while retaining committed orders",
          measure:
            "Restoration finishes within five minutes, no committed order is lost, and all agreed catalogue checks pass for the restored version",
        },
        architecture:
          "Versioned artifacts, compatible data changes, and a clear activation boundary can support rollback. Rehearse with post-release writes rather than an untouched database.",
        tradeoff:
          "Preserving older representations adds storage and migration work. Some changes require a forward repair because safe reversal would discard valid new work.",
      },
    },
    {
      id: "observability",
      name: "Observability",
      definition:
        "System outputs help operators tell relevant operating conditions apart and diagnose them.",
      related: [],
      parent: "deployment-and-operation",
      lesson: {
        stakeholder:
          "When submissions stop arriving, operators need to tell a quiet queue from a stalled worker.",
        requirement:
          "The available operating outputs must let operators distinguish the agreed queue and worker conditions.",
        distinction:
          "Observability concerns what can be inferred about operating conditions from outputs. Analysability concerns investigating causes and impacts. Collecting many metrics does not help if different conditions look the same to an operator.",
        questions: [
          "Which conditions must be distinguished?",
          "Which signals reveal each one and how fresh are they?",
          "What happens if the monitoring path itself fails?",
        ],
        scenario: {
          source: "On-call operator",
          stimulus: "Checks a submission pipeline with no recent completions",
          environment:
            "A rehearsal alternates between an empty queue, stalled worker, and failed dependency",
          artifact: "Pipeline metrics, traces, and operational view",
          response: "Exposes evidence that distinguishes the three conditions",
          measure:
            "The operator correctly identifies every injected condition within five minutes of onset in the agreed exercises",
        },
        architecture:
          "Signals should connect accepted work, queued work, and completed work at meaningful boundaries. Include timestamps and monitoring-health evidence so silence has an interpretable meaning.",
        tradeoff:
          "High-detail telemetry adds cost and can expose sensitive data. Heavy sampling reduces volume but may miss rare conditions.",
      },
    },
    {
      id: "safety",
      name: "Safety",
      definition:
        "The system avoids or limits harm under specified operating conditions.",
      related: [],
      lesson: {
        stakeholder:
          "A software fault must not let the training rig exceed the limits that protect people nearby.",
        requirement:
          "The control system must keep the identified hazards within agreed limits under the specified operating and failure conditions.",
        distinction:
          "Safety concerns harm, not simply whether the system is working. A service can be unavailable yet safe, or available while behaving dangerously. Security failures may create hazards, but safety also covers accidents and equipment failures.",
        questions: [
          "Which harms and hazards have been identified?",
          "Which operating and failure conditions are included?",
          "Who establishes acceptable limits and the required assurance evidence?",
        ],
        scenario: {
          source: "Simulated temperature sensor",
          stimulus:
            "Reports a value above the training rig's safe operating limit",
          environment:
            "An isolated simulator with the agreed single-fault cases",
          artifact: "Heater control and shutdown path",
          response: "Moves the simulated heater to its defined safe condition",
          measure:
            "In every specified simulator case, heating stops within 200 milliseconds and remains disabled until the authorized reset condition is met",
        },
        architecture:
          "Hazard analysis can identify independent protective paths, safe states, and evidence needed beyond normal functional testing. This teaching scenario does not establish a real system's safety.",
        tradeoff:
          "A conservative shutdown can protect people while interrupting useful service. The safe response depends on the hazard; stopping everything is not universally safe.",
      },
    },
    {
      id: "hazard-detection-and-warning",
      name: "Hazard detection and warning",
      definition:
        "The system detects hazardous conditions and warns people or other systems in time for them to respond effectively.",
      related: [],
      parent: "safety",
      lesson: {
        stakeholder:
          "A warning is useful only if the operator receives it early enough to act.",
        requirement:
          "Specified hazardous conditions must be detected and communicated within the time available for an effective response.",
        distinction:
          "Detection identifies a hazardous condition; warning communicates it to someone or something able to act. An event in a log is not necessarily an effective warning. Prevention and safe shutdown are related outcomes with separate requirements.",
        questions: [
          "What condition requires a warning?",
          "How much response time does the recipient need?",
          "How are missed warnings, false alarms, and failed notification paths handled?",
        ],
        scenario: {
          source: "Simulated cold-room sensor",
          stimulus: "Reports temperature above the agreed hazard threshold",
          environment:
            "A test installation with the normal operator notification channel available",
          artifact: "Temperature monitoring and alert path",
          response: "Detects the excursion and delivers an actionable warning",
          measure:
            "All specified excursions lasting thirty seconds produce an identified-location warning within ten further seconds; no warning is lost in the notification-path failure exercises",
        },
        architecture:
          "Detection intervals, event transport, acknowledgement, and fallback notification paths must fit the response budget. Verify receipt and meaning, not just event creation.",
        tradeoff:
          "Sensitive thresholds can warn earlier while increasing false alarms. Repeated false alarms can make operators slower to respond to genuine hazards.",
      },
    },
    {
      id: "fail-safe-behavior",
      name: "Fail-safe behavior",
      definition:
        "A system enters or maintains a defined safe condition when specified failures occur.",
      related: [],
      parent: "safety",
      lesson: {
        stakeholder:
          "If the controller loses the position signal, the simulator must enter the safe mode we agreed on.",
        requirement:
          "The system must enter and maintain the defined safe condition when the specified position-signal failure occurs.",
        distinction:
          "Fail-safe behavior concerns the state reached after a failure. Fault tolerance may keep service running; a safe response may deliberately stop it. The safe state must come from the hazard context, not a universal rule to switch off.",
        questions: [
          "What state is safe for this hazard?",
          "Which failures trigger it and how are they detected?",
          "What conditions permit a return to normal operation?",
        ],
        scenario: {
          source: "Position-signal simulator",
          stimulus: "Stops supplying valid position updates",
          environment:
            "A controlled motion simulator in the agreed operating modes",
          artifact: "Simulated motion controller",
          response:
            "Enters the specified safe mode and prevents automatic restart",
          measure:
            "For every specified signal-loss case, the safe-mode output is asserted within 100 milliseconds and remains asserted until the defined manual reset sequence",
        },
        architecture:
          "Failure detection, safe-state control, and reset authority may need protection from faults in the normal control path. Verify transitions and persistence of the safe state.",
        tradeoff:
          "An overly sensitive trigger can cause disruptive stops. Delaying the transition to avoid nuisance trips can leave too little time to prevent harm.",
      },
    },
    {
      id: "safe-integration",
      name: "Safe integration",
      definition:
        "Components work together without allowing specified hazards to exceed acceptable limits.",
      related: [],
      parent: "safety",
      lesson: {
        stakeholder:
          "The new alarm component must not prevent the existing shutdown component from doing its job.",
        requirement:
          "The assembled components must keep the identified hazards within agreed limits during their specified interactions and failures.",
        distinction:
          "Safe integration concerns hazards arising from components working together. Individual component safety evidence does not cover every interaction. Integrability measures the effort of assembling the system, which can be low even when the result is unsafe.",
        questions: [
          "Which new interactions can affect a hazard?",
          "Do components share power, timing, or communication resources?",
          "Which assumptions from component evidence still hold after assembly?",
        ],
        scenario: {
          source: "Simulated alarm component",
          stimulus:
            "Produces its maximum supported message load during a shutdown demand",
          environment:
            "An isolated simulator with both components sharing the planned bus",
          artifact: "Alarm and shutdown integration",
          response:
            "Preserves the shutdown path despite the concurrent alarm traffic",
          measure:
            "Every specified concurrency case asserts the shutdown output within the agreed 100-millisecond bound, with no lost shutdown demand",
        },
        architecture:
          "Resource separation, interface timing contracts, and review of shared failure causes can protect safety functions. Reassess component assumptions at the assembled-system boundary.",
        tradeoff:
          "Dedicated resources can reduce interference but increase hardware and maintenance costs. Reusing a shared bus can make timing and fault interactions harder to justify.",
      },
    },
    {
      id: "privacy",
      name: "Privacy",
      definition:
        "Personal information is handled only for agreed purposes and audiences, within agreed limits on use.",
      related: [
        "security",
        "data-minimization",
        "purpose-limitation",
        "deletion-effectiveness",
      ],
      lesson: {
        stakeholder:
          "People gave us these details to arrange delivery, not to build marketing profiles.",
        requirement:
          "Personal information must stay within agreed purposes, audiences, and use boundaries.",
        distinction:
          "Security protects against unauthorized access or modification. Privacy also asks whether collection and use are appropriate, even when authorized. A delete button provides a capability. Keeping deleted information inaccessible through the specified recovery paths is a quality outcome.",
        questions: [
          "What purposes and audiences have people agreed to?",
          "What information is necessary?",
          "Could retention, backups, or downstream copies allow use beyond those agreed limits?",
        ],
        scenario: {
          source: "Authorized marketing analyst",
          stimulus: "Queries the analytics export",
          environment: "Delivery records include customer contact details",
          artifact: "Analytics export pipeline",
          response:
            "Exports only information permitted for the analytics purpose",
          measure:
            "No phone numbers or street addresses appear in the agreed export and re-identification review cases",
        },
        architecture:
          "Privacy requirements can shape where data is held, how much is collected, whether different purposes need separate stores, how long records are kept, how deletion reaches other copies, and who has access. Passing a bounded set of tests cannot establish complete privacy protection.",
        tradeoff:
          "Keeping detailed records can help with audits and recovery, but also exposes more information. Aggregating analytics can remove details needed for troubleshooting.",
      },
    },
    {
      id: "data-minimization",
      name: "Data minimization",
      definition:
        "The system keeps or processes only the information needed for its agreed purposes.",
      related: ["privacy"],
      parent: "privacy",
      lesson: {
        stakeholder:
          "We need the delivery postcode for planning, but not a permanent copy of every customer's full address.",
        requirement:
          "The planning pipeline must collect, process, and retain only the information necessary for its agreed purpose.",
        distinction:
          "Minimization concerns how much information is needed and kept. Purpose limitation concerns what it is used for. Removing a name does not necessarily make a detailed record anonymous or necessary.",
        questions: [
          "What purpose requires each field?",
          "Could less precise or aggregated data serve that purpose?",
          "Which temporary copies and retention periods are necessary?",
        ],
        scenario: {
          source: "Route-planning analyst",
          stimulus: "Requests the daily planning dataset",
          environment:
            "Source delivery records contain full customer contact details",
          artifact: "Planning data pipeline and retained dataset",
          response:
            "Provides only the fields and precision approved for planning",
          measure:
            "Every output and temporary dataset in the agreed pipeline inspection conforms to the approved field list, and temporary address records are removed within one hour of successful aggregation",
        },
        architecture:
          "Data contracts, aggregation boundaries, temporary storage, and retention controls can reduce unnecessary copies. Check intermediate stages as well as the final export.",
        tradeoff:
          "Keeping less detail reduces exposure but can make later troubleshooting or new analyses impossible. New purposes may require fresh collection or a separately approved dataset.",
      },
    },
    {
      id: "purpose-limitation",
      name: "Purpose limitation",
      definition:
        "Information provided for a stated purpose stays within the agreed uses.",
      related: ["privacy"],
      parent: "privacy",
      lesson: {
        stakeholder:
          "People gave us contact details for appointment reminders, not advertising.",
        requirement:
          "Contact information supplied for reminders must remain within the agreed reminder uses.",
        distinction:
          "Purpose limitation concerns permitted uses of information, including uses by authorized staff. Confidentiality concerns who can access it. Minimization concerns whether the information is needed and how much is kept.",
        questions: [
          "Which uses were agreed and which are excluded?",
          "How is purpose carried through copies and exports?",
          "Who may authorize a change of purpose?",
        ],
        scenario: {
          source: "Authorized marketing operator",
          stimulus:
            "Attempts to include reminder-only contacts in a campaign export",
          environment:
            "Contact records carry the agreed reminder-only use restriction",
          artifact: "Contact service and export policy",
          response:
            "Excludes records whose permitted purposes do not include the campaign",
          measure:
            "No reminder-only record appears in any agreed campaign-export test, while permitted reminder delivery continues to work",
        },
        architecture:
          "Purpose-aware data access and separate stores can help enforce use boundaries. Copies need to retain the applicable restrictions; policy cannot follow information that loses its context.",
        tradeoff:
          "Separating uses can duplicate infrastructure and complicate legitimate cross-purpose work. A broad access role is convenient but may conceal inappropriate use by an authorized person.",
      },
    },
    {
      id: "transparency-and-accountability",
      name: "Transparency and accountability",
      definition:
        "People affected by a system can understand its relevant practices and review actions that have consequences for them.",
      related: [],
      lesson: {
        stakeholder:
          "Applicants should be able to find out how their case was handled and ask someone to review it.",
        requirement:
          "Affected applicants must receive understandable information about the agreed case-handling practices and have consequential actions available for review.",
        distinction:
          "Transparency makes relevant practices understandable; accountability makes actions reviewable and responsibilities identifiable. A public policy page does not show how a particular case was handled. Explanation of one result is only part of the broader concern.",
        questions: [
          "Who is affected and what do they need to understand?",
          "Which actions can they ask to have reviewed?",
          "Who is responsible for responding, using what evidence?",
        ],
        scenario: {
          source: "Permit applicant",
          stimulus: "Requests a review of how a case was handled",
          environment:
            "The case includes an automated recommendation and a human decision",
          artifact: "Case information and review process",
          response:
            "Provides an understandable account and routes the review to the responsible team",
          measure:
            "Every case in the agreed review sample includes the relevant process notice, identifiable decision responsibility, and retrievable evidence sufficient for the defined review",
        },
        architecture:
          "Notices, decision records, responsibility assignments, and review workflows need consistent versions and identifiers. An organizational review process must exist alongside the software.",
        tradeoff:
          "Detailed disclosure can expose personal information or operational protections. Excessively generic notices can satisfy a document checklist while leaving affected people uninformed.",
      },
    },
    {
      id: "disclosure-of-ai-use-and-limitations",
      name: "Disclosure of AI use and limitations",
      definition:
        "People receive information they can understand about how AI is involved and its known limitations.",
      related: [],
      parent: "transparency-and-accountability",
      lesson: {
        stakeholder:
          "Reviewers need to know when a summary was generated by AI and what they still have to check.",
        requirement:
          "Reviewers must receive understandable notice of AI involvement and the relevant known limitations before relying on a generated summary.",
        distinction:
          "Disclosure identifies AI involvement and known limits. Explainability concerns how a result was reached. A generic AI label may disclose the technology without helping users understand which parts need verification.",
        questions: [
          "Who may rely on the output?",
          "Which limitations affect their next action?",
          "Does the notice remain with copied or exported output?",
        ],
        scenario: {
          source: "Case reviewer",
          stimulus: "Opens or exports an AI-generated summary",
          environment:
            "The summary may omit details and must be checked against source records",
          artifact: "Summary display and export",
          response:
            "Shows AI involvement and the task-relevant verification notice",
          measure:
            "The notice is present on every supported output path, and at least 90% of study participants identify that source checking remains required",
        },
        architecture:
          "Keep origin and limitation metadata with the output through rendering and export. Update notices when model behavior or intended use changes.",
        tradeoff:
          "Long notices may go unread. Short notices can omit an important limitation, so their usefulness needs audience testing.",
      },
    },
    {
      id: "auditability",
      name: "Auditability",
      definition:
        "Records let a reviewer reconstruct actions and decisions, including the information used.",
      related: ["explanation-faithfulness"],
      parent: "transparency-and-accountability",
      lesson: {
        stakeholder:
          "A reviewer needs to reconstruct what happened to a claim even after the policy has changed.",
        requirement:
          "Retained records must let an authorized reviewer reconstruct the agreed claim actions, decisions, and supporting information.",
        distinction:
          "Auditability concerns reconstructing events and their evidence. Decision traceability focuses on who or what decided and the available basis. Reproducibility asks whether an equivalent result can be obtained again, which historical reconstruction alone may not support.",
        questions: [
          "Which events and evidence must be reconstructable?",
          "Which versions and timestamps are needed?",
          "How are records protected, retained, and accessed?",
        ],
        scenario: {
          source: "Authorized claims auditor",
          stimulus: "Reviews a claim after a policy revision",
          environment:
            "The original decision occurred under an earlier policy version",
          artifact: "Claim event history and retained evidence",
          response:
            "Reconstructs the sequence and the information used at each decision",
          measure:
            "Every claim in the agreed audit sample has a complete ordered action history and retrievable references to its decision inputs and policy version",
        },
        architecture:
          "Stable identifiers, versioned references, protected histories, and retention planning make reconstruction possible. A log entry pointing to an overwritten record may provide little audit evidence.",
        tradeoff:
          "Rich histories increase storage and privacy obligations. Retaining too little can make later reconstruction impossible even when the current record looks complete.",
      },
    },
    {
      id: "decision-traceability",
      name: "Decision traceability",
      definition:
        "A reviewer can determine who or what made a decision and what basis was available at the time.",
      related: ["grounding"],
      parent: "auditability",
      lesson: {
        stakeholder:
          "For this rejection, tell me who decided and which policy and evidence they had at the time.",
        requirement:
          "Each covered decision must be traceable to its responsible actor and the basis available when it was made.",
        distinction:
          "Traceability connects a decision to its actor and evidence. Grounding asks whether source material supports a claim. A complete trace can reveal that a decision used poor evidence; it does not establish that the decision was correct.",
        questions: [
          "Which decisions are covered?",
          "What counts as the decision's basis?",
          "Can earlier evidence and policy versions still be retrieved?",
        ],
        scenario: {
          source: "Decision reviewer",
          stimulus: "Opens a disputed rejection",
          environment: "Relevant records have since been updated",
          artifact: "Decision record and evidence references",
          response:
            "Identifies the actor and preserves the basis as it stood at decision time",
          measure:
            "Every sampled rejection resolves to one responsible human or service identity and retrievable versions of all inputs required by the review policy",
        },
        architecture:
          "Capture decision context at commitment time and use stable version references. Reconstructing context later from current data can silently change the apparent basis.",
        tradeoff:
          "Capturing more context helps review but increases sensitive retention. A minimal reference is cheaper only while the referenced version remains available.",
      },
    },
    {
      id: "provenance",
      name: "Data and model provenance",
      definition:
        "A reviewer can trace which inputs, versions, settings, or transformations produced an artifact.",
      related: ["explanation-faithfulness"],
      parent: "auditability",
      lesson: {
        stakeholder:
          "We need to know which dataset and model produced this published estimate.",
        requirement:
          "A published estimate must be traceable through the agreed input, model, configuration, and transformation history.",
        distinction:
          "Provenance concerns an artifact's origins and processing history. Decision traceability concerns a decision's actor and basis. Provenance can identify what produced an estimate without proving it was accurate or reproducible.",
        questions: [
          "Which inputs and transformations need identification?",
          "Are versions immutable and available for the required period?",
          "Where can processing happen outside the tracked path?",
        ],
        scenario: {
          source: "Forecast reviewer",
          stimulus: "Investigates a published demand estimate",
          environment: "Newer datasets and models have been released",
          artifact: "Forecast artifact and provenance records",
          response:
            "Resolves the original dataset, model, settings, and processing steps",
          measure:
            "All artifacts in the agreed publication sample resolve to retained identifiers for every required input version and transformation, with no unresolved reference",
        },
        architecture:
          "Attach provenance when artifacts are created and propagate it through transformations. Immutable identifiers and retention rules help prevent a reference from drifting to a newer artifact.",
        tradeoff:
          "Fine-grained lineage can be expensive to store and query. Coarse lineage is simpler but may not explain which source record contributed to a disputed result.",
      },
    },
    {
      id: "fairness",
      name: "Fairness",
      definition:
        "Outcomes or errors meet a defined criterion for equity across the affected populations.",
      related: ["accuracy"],
      lesson: {
        stakeholder:
          "A good overall error rate is not enough if the service makes far more mistakes for one group of users.",
        requirement:
          "The service's outcomes or errors must meet the agreed fairness criterion for the defined affected populations.",
        distinction:
          "Fairness requires a stated criterion and context. Equal error rates, equal selection rates, and equitable benefits are different goals and can conflict. Overall accuracy cannot establish any of them by itself.",
        questions: [
          "Who is affected and which harms matter?",
          "Which criterion is justified for this use?",
          "Are labels and group samples adequate to evaluate it?",
        ],
        scenario: {
          source: "Evaluation team",
          stimulus: "Reviews a document-triage model before release",
          environment:
            "A labeled evaluation set with the agreed language groups represented",
          artifact: "Triage model and evaluation report",
          response:
            "Reports relevant errors by group against the chosen criterion",
          measure:
            "The false-negative-rate gap between each agreed language group and the reference is at most five percentage points, with uncertainty reported and undersized groups marked inconclusive",
        },
        architecture:
          "Evaluation data, group definitions, outcome monitoring, and review authority need deliberate design. Keep the chosen fairness criterion visible when approving a release.",
        tradeoff:
          "Improving one fairness measure can worsen another or change overall accuracy. Gathering enough group evidence also raises privacy and data-governance questions.",
      },
    },
    {
      id: "error-rate-parity",
      name: "Parity of relevant error rates",
      definition:
        "Differences in a specified error rate between defined groups stay within an agreed limit.",
      related: [],
      parent: "fairness",
      lesson: {
        stakeholder:
          "Urgent requests written in one supported language should not be missed much more often than those in another.",
        requirement:
          "Differences in the agreed missed-urgent-request rate between supported language groups must stay within the stated bound.",
        distinction:
          "Error-rate parity compares a specified error, denominator, and set of groups. Equal total accuracy can hide different false-negative rates. Meeting this criterion does not establish fairness under every other relevant measure.",
        questions: [
          "Which error rate and denominator are being compared?",
          "Which groups and reference are justified?",
          "What sample size and uncertainty are acceptable?",
        ],
        scenario: {
          source: "Model evaluator",
          stimulus: "Measures missed urgent requests by language",
          environment:
            "The agreed labeled set contains at least 300 urgent requests per evaluated language",
          artifact: "Request-triage model",
          response: "Meets the chosen bound and reports the group rates",
          measure:
            "The maximum difference in false-negative rates between evaluated languages is at most four percentage points; counts and agreed confidence intervals are reported",
        },
        architecture:
          "Versioned labels, explicit denominators, and group-level evaluation are necessary to measure the gap. Monitor new data because parity observed before release may not persist.",
        tradeoff:
          "Changing a decision threshold to reduce missed cases may increase false alarms. Small group samples can make an apparently small gap unreliable.",
      },
    },
    {
      id: "equity-of-relevant-outcomes",
      name: "Equity of relevant outcomes",
      definition:
        "Benefits or burdens meet an agreed criterion for equity across the affected populations.",
      related: [],
      parent: "fairness",
      lesson: {
        stakeholder:
          "Households that rely on shared phones should not lose practical access to appointment reminders.",
        requirement:
          "The reminder process must meet the agreed criterion for equitable access across the affected household groups.",
        distinction:
          "Outcome equity concerns the distribution of relevant benefits or burdens. Equal message counts need not produce equal access when people use different devices or communication arrangements. The criterion requires stakeholder justification.",
        questions: [
          "Which benefit or burden is being assessed?",
          "Which circumstances affect people's ability to receive it?",
          "How will unequal outcomes be measured without claiming unsupported causes?",
        ],
        scenario: {
          source: "Service-access reviewer",
          stimulus:
            "Evaluates the reminder process with representative households",
          environment:
            "The study includes individual-phone and shared-phone households",
          artifact: "Reminder service and supported contact alternatives",
          response: "Provides a usable reminder route for the agreed groups",
          measure:
            "At least 95% of participants in each evaluated household group can receive and act on a reminder through an agreed route; group counts and uncertainty are reported",
        },
        architecture:
          "Alternative delivery channels, contact preferences, and evaluation of actual receipt can matter more than sending another message. Record which outcome the service can observe.",
        tradeoff:
          "Additional channels cost more and may reveal sensitive appointment information. Observed differences can guide investigation but do not by themselves establish why the differences occurred.",
      },
    },
    {
      id: "authorization",
      name: "Authorization",
      definition:
        "People and systems can perform actions or access resources only as their current permissions allow.",
      related: [],
      parent: "security",
      lesson: {
        stakeholder:
          "A case worker may edit their assigned cases, but must not edit another team's cases by changing the request URL.",
        requirement:
          "Every covered case action must enforce the current permission policy for the actor, resource, and action.",
        distinction:
          "Authentication establishes an identity; authorization determines what that identity may do. Hiding an edit button is insufficient because callers may reach the API directly. Confidentiality and integrity depend on correct enforcement across access paths.",
        questions: [
          "What policy applies to each resource and action?",
          "Where is it enforced for direct and background requests?",
          "When must reassignment or revocation take effect?",
        ],
        scenario: {
          source: "Authenticated case worker",
          stimulus: "Attempts to edit a case assigned to another team",
          environment: "The current assignment policy denies that edit",
          artifact: "Case-update API and permission check",
          response: "Rejects the action at the server boundary",
          measure:
            "Every forbidden actor-resource-action combination in the agreed suite is rejected without changing state, including direct API calls and recently reassigned cases",
        },
        architecture:
          "Enforce policy at trusted boundaries and define how assignment data reaches each check. Review service identities and asynchronous actions as well as user requests.",
        tradeoff:
          "Central policy checks simplify consistency but can add dependency latency. Cached policy improves availability while creating a possible delay before revocation takes effect.",
      },
    },
    {
      id: "battery-endurance",
      name: "Battery endurance",
      definition:
        "How long a device can run, or how much useful work it can do, with its available battery charge.",
      related: ["energy-efficiency"],
      parent: "resource-efficiency",
      context:
        "How long a charge lasts depends on the workload and available battery energy as well as energy efficiency. Battery endurance does not always fit under energy efficiency.",
      lesson: {
        stakeholder:
          "A field tablet needs to last a full inspection shift without finding a charger.",
        requirement:
          "The supported tablet must sustain the agreed inspection workload for the required shift duration on its available charge.",
        distinction:
          "Endurance measures duration or useful work on a charge. Energy efficiency measures energy per useful work. Battery capacity, age, temperature, display brightness, and network conditions can change endurance without changing software efficiency.",
        questions: [
          "What workload and idle periods represent a shift?",
          "Which battery condition and starting charge apply?",
          "Which display and network settings are assumed?",
        ],
        scenario: {
          source: "Field inspector",
          stimulus: "Uses the tablet for a full shift",
          environment:
            "The reference device starts at 100% charge with at least 80% of its rated battery capacity, under agreed temperature and network conditions",
          artifact: "Tablet and inspection application",
          response:
            "Supports the representative inspection workload without charging",
          measure:
            "Completes eight hours and 40 inspections with at least 10% charge remaining and no disabled required feature",
        },
        architecture:
          "Background work, display use, radio activity, and local persistence affect endurance. Measure on representative hardware rather than inferring it from CPU use alone.",
        tradeoff:
          "Reducing updates or screen brightness may extend runtime but make inspection harder. A larger battery can increase duration while adding weight and cost.",
      },
    },
    {
      id: "resilience",
      name: "Resilience",
      definition:
        "The system can withstand disruption and restore acceptable service.",
      related: [],
      parent: "reliability",
      lesson: {
        stakeholder:
          "When the regional link fails, depots need to keep essential work going and catch up safely afterward.",
        requirement:
          "The depot system must withstand the agreed disruption, preserve essential work, and restore acceptable service when connectivity returns.",
        distinction:
          "Resilience can include tolerating disruption and recovering afterward. Fault tolerance focuses on behavior during a fault; recoverability focuses on restoration. Define the essential service and recovery conditions rather than relying on the broad label.",
        questions: [
          "Which disruptions and duration are covered?",
          "What essential service must remain?",
          "How are conflicts and accumulated work handled after restoration?",
        ],
        scenario: {
          source: "Regional network",
          stimulus: "Becomes unavailable for one hour",
          environment: "A depot starts with its required local data available",
          artifact: "Depot application and synchronization path",
          response:
            "Records essential local work and reconciles it after reconnection",
          measure:
            "All agreed essential tasks remain available during the outage, no committed local record is lost, and the one-hour backlog reconciles within fifteen minutes of stable reconnection",
        },
        architecture:
          "Local autonomy, durable queues, conflict rules, and recovery capacity can support resilience across the whole disruption cycle. Rehearse the return to service as well as the outage.",
        tradeoff:
          "Local operation can preserve service while creating conflicting state. Provisioning enough spare capacity to catch up quickly costs more during normal operation.",
      },
    },
    {
      id: "functional-correctness",
      name: "Functional correctness",
      definition:
        "Results agree with the specified domain rules or reference results.",
      related: ["functional-suitability", "accuracy", "data-consistency"],
      parent: "output-quality",
      lesson: {
        stakeholder:
          "The invoice total must follow the agreed tax and rounding rules, including refunds.",
        requirement:
          "Invoice results must agree with the specified domain rules for the supported transaction cases.",
        distinction:
          "A rule that the system must enforce can be FR. A statement about the correctness of computed results is a quality concern; context can support both readings. Accuracy may compare against observations, while domain-rule correctness uses the agreed rules as its reference.",
        questions: [
          "Which rule version is authoritative?",
          "Which boundary and exception cases apply?",
          "How is the expected result established independently?",
        ],
        scenario: {
          source: "Billing clerk",
          stimulus: "Calculates an invoice containing a partial refund",
          environment:
            "The agreed tax jurisdiction, currency, and rule version apply",
          artifact: "Invoice calculation service",
          response:
            "Calculates totals and rounding according to the reference rules",
          measure:
            "Every case in the independently worked acceptance set matches the expected line and invoice totals exactly to the supported currency precision",
        },
        architecture:
          "Keep rule versions, numerical representations, and calculation boundaries explicit. Independent worked examples provide a stronger oracle than tests that repeat the implementation's formula.",
        tradeoff:
          "Supporting many historical rule versions increases maintenance work. A single shared calculation path reduces inconsistency but can spread a defect across all consumers.",
      },
    },
    {
      id: "human-oversight",
      name: "Human oversight",
      definition:
        "People can identify consequential system errors and carry out their intended review responsibilities.",
      related: ["explainability"],
      parent: "transparency-and-accountability",
      lesson: {
        stakeholder:
          "A reviewer needs enough information and authority to catch and correct a bad recommendation before it affects the case.",
        requirement:
          "The review process must let responsible people identify consequential recommendation errors and intervene before the agreed action boundary.",
        distinction:
          "Human oversight requires a practical opportunity and authority to act. A review button alone does not establish effective oversight. Explainability can help reviewers understand a recommendation but does not guarantee that they can detect its errors.",
        questions: [
          "Which decisions require review and when?",
          "What evidence and authority does the reviewer have?",
          "Is there enough time and staffing to review meaningfully?",
        ],
        scenario: {
          source: "Assigned case reviewer",
          stimulus:
            "Receives a recommendation with a planted consequential error",
          environment:
            "A supervised exercise with representative evidence and workload",
          artifact: "Recommendation review and approval workflow",
          response:
            "Allows the reviewer to inspect evidence, correct the recommendation, and block the resulting action",
          measure:
            "Every planted critical error is identified and corrected before approval in the agreed exercise, and no action proceeds without the required review",
        },
        architecture:
          "Reviewable evidence, clear pending states, intervention controls, and enforcement at commitment time make oversight possible. Operational staffing remains part of the requirement.",
        tradeoff:
          "More review can delay service and overload staff. Excessive trust in automated recommendations can turn a formal review step into routine approval.",
      },
    },
    {
      id: "data-quality",
      name: "Data quality",
      definition:
        "Information is accurate, up to date, or consistent enough for its intended use.",
      related: [],
      parent: "functional-suitability",
      lesson: {
        stakeholder:
          "A complete dashboard is misleading if the stock values are stale or disagree with the warehouse records.",
        requirement:
          "Stock information must meet the agreed accuracy, freshness, and agreement criteria for replenishment decisions.",
        distinction:
          "Data quality depends on intended use. Accurate historical data may be too old for today's decision. Freshness, consistency, and correctness need their own criteria rather than one unexplained quality score.",
        questions: [
          "Which decisions use the information?",
          "What is the reference for accuracy and agreement?",
          "How much delay or missing data is acceptable?",
        ],
        scenario: {
          source: "Replenishment planner",
          stimulus: "Reviews the daily stock dataset",
          environment:
            "The agreed set of warehouse source records is available",
          artifact: "Stock data pipeline",
          response:
            "Produces data fit for the replenishment task and identifies exceptions",
          measure:
            "At least 99.5% of sampled quantities match the source snapshot, every record carries its source time, and all records older than fifteen minutes are flagged",
        },
        architecture:
          "Source contracts, validation, lineage, and explicit exception handling help preserve meaning through the pipeline. Report missing or stale evidence instead of silently substituting a plausible value.",
        tradeoff:
          "Rejecting questionable records can improve trust while reducing coverage. Accepting them with warnings leaves users to judge whether they remain useful.",
      },
    },
    {
      id: "freshness",
      name: "Freshness",
      definition:
        "Information reflects relevant changes at its source soon enough for its intended use.",
      related: ["performance"],
      parent: "data-quality",
      context:
        "Placed under data quality for navigation. A propagation-delay requirement also concerns performance.",
      lesson: {
        stakeholder:
          "If a delivery is canceled, dispatchers need to see that soon enough to stop loading it.",
        requirement:
          "The dispatch view must reflect relevant source changes within the delay allowed by its operational use.",
        distinction:
          "Freshness concerns how current information is for its task. A fast response can return stale data, and frequent refreshes alone do not establish end-to-end freshness.",
        questions: [
          "Which source change starts the clock?",
          "When is the change visible and usable at the destination?",
          "What happens during backlog or disconnection?",
        ],
        scenario: {
          source: "Order operator",
          stimulus: "Commits a delivery cancellation",
          environment: "The agreed normal workload with stable connectivity",
          artifact: "Cancellation propagation and dispatch view",
          response:
            "Shows the cancellation and prevents loading from the updated view",
          measure:
            "At least 99% of committed cancellations are visible at dispatch within five seconds, measured from source commit to usable display",
        },
        architecture:
          "Event delivery, polling, cache expiry, and timestamps all affect freshness. Measure from source commitment through the final view rather than stopping at the message broker.",
        tradeoff:
          "More frequent refreshes consume resources. Serving the last known value can preserve access during an outage, but its age must be apparent.",
      },
    },
    {
      id: "data-consistency",
      name: "Data consistency",
      definition:
        "Different representations of the same facts agree under the specified rules for consistency and propagation.",
      related: ["functional-correctness", "interoperability"],
      parent: "data-quality",
      context:
        "The relevant quality family depends on what must agree: different representations of a fact, a state with its business rules, or copies of data despite failures. Specify the consistency model and the allowed delay.",
      lesson: {
        stakeholder:
          "The stock count shown in picking and replenishment must agree once the movement has propagated.",
        requirement:
          "The covered stock representations must agree according to the specified consistency model and propagation limits.",
        distinction:
          "Consistency may concern replicas agreeing, business invariants holding, or agreement surviving failures. These are different promises. Two copies can agree on an incorrect value, so consistency does not by itself establish correctness.",
        questions: [
          "Which facts and representations must agree?",
          "Is temporary disagreement allowed, and for how long?",
          "Which invariants must hold even during a failure?",
        ],
        scenario: {
          source: "Warehouse operator",
          stimulus: "Commits a stock movement",
          environment: "The agreed workload with no active network partition",
          artifact: "Picking and replenishment read models",
          response: "Applies the committed movement to both representations",
          measure:
            "Both read models show the same movement version and quantity within three seconds for 99% of movements, with no duplicate application of a movement in the agreed tests",
        },
        architecture:
          "Choose transaction and propagation boundaries that match the promised agreement. Version identifiers and idempotent updates help distinguish late data from conflicting or duplicate data.",
        tradeoff:
          "Stronger coordination can increase latency or reduce availability during a partition. Allowing temporary disagreement requires users and downstream work to tolerate it.",
      },
    },
    {
      id: "reproducibility",
      name: "Reproducibility",
      definition:
        "A computation can produce equivalent results again with specified inputs, methods, code, and conditions.",
      related: ["testability"],
      parent: "output-quality",
      context:
        "Reproducibility appears under output quality to make it easier to find. Repeating a scientific result, making a system easy to test, and reconstructing a past decision are different goals.",
      lesson: {
        stakeholder:
          "Another analyst should be able to rerun this published result and get an equivalent answer.",
        requirement:
          "The published computation must produce equivalent results again from the specified inputs, methods, code, and conditions.",
        distinction:
          "Reproducibility concerns obtaining equivalent results again. Provenance identifies what produced an artifact, and auditability reconstructs what happened. Neither guarantees that the recorded computation can still run or that its result is correct.",
        questions: [
          "What degree of equivalence is required?",
          "Which data, dependencies, settings, and randomness must be controlled?",
          "How long must the rerun remain possible?",
        ],
        scenario: {
          source: "Independent analyst",
          stimulus: "Reruns a published demand analysis",
          environment:
            "The retained inputs, code, dependencies, and declared random seed are available",
          artifact: "Analysis package and execution environment",
          response: "Produces results equivalent to the published outputs",
          measure:
            "All reported indicators match within the agreed absolute tolerance of 0.001 in three clean-environment reruns",
        },
        architecture:
          "Retained inputs, pinned dependencies, controlled randomness, and declared numerical tolerances support reruns. Record hardware assumptions where they can affect results.",
        tradeoff:
          "Preserving runnable environments costs storage and maintenance effort. Bit-for-bit equivalence can restrict hardware or algorithm choices more than the scientific task requires.",
      },
    },
    {
      id: "backward-compatibility",
      name: "Backward compatibility",
      definition:
        "After a system change, earlier data, interfaces, clients, or workflows still work as required.",
      related: ["modifiability", "interoperability", "deployability"],
      parent: "compatibility-and-integration",
      context:
        "Backward compatibility may involve interoperability, coexistence, or limiting the impact of a change. Identify which existing behavior the change must preserve.",
      lesson: {
        stakeholder:
          "Updating the service must not stop last month's supported client from submitting a booking.",
        requirement:
          "The updated service must preserve the agreed behavior for supported earlier clients, interfaces, data, and workflows.",
        distinction:
          "Backward compatibility preserves earlier expectations through a change. Interoperability concerns systems working together; deployability concerns releasing the change. An unchanged message shape can still be incompatible if its meaning or error behavior changes.",
        questions: [
          "Which older versions and behaviors remain supported?",
          "Are stored data and error semantics included?",
          "How will support end and migration be communicated?",
        ],
        scenario: {
          source: "Supported previous-version client",
          stimulus: "Submits a booking after the service update",
          environment:
            "The service also holds records written by the previous release",
          artifact: "Updated booking API and data readers",
          response:
            "Preserves the supported request, response, and record behavior",
          measure:
            "All agreed previous-version contract cases pass unchanged, and every sampled earlier record remains readable with its original meaning",
        },
        architecture:
          "Versioned contracts, additive changes, compatibility tests, and staged data migrations can preserve earlier expectations. Test semantics as well as schema acceptance.",
        tradeoff:
          "Long support windows accumulate code paths and constrain change. Ending compatibility simplifies the system but requires an explicit migration agreement.",
      },
    },
    {
      id: "model-drift",
      name: "Model drift",
      definition:
        "The model remains effective enough as real-world patterns in the relevant inputs and outcomes change over time.",
      related: [],
      parent: "output-quality",
      lesson: {
        stakeholder:
          "The classifier worked last year, but new document types may make it less useful now.",
        requirement:
          "The model must remain within agreed effectiveness limits as the relevant input and outcome patterns change over time.",
        distinction:
          "Here the quality concern is maintaining effectiveness as conditions change; drift itself describes a change in patterns. A change in inputs does not always reduce effectiveness, and a stable input distribution does not prove effectiveness is unchanged.",
        questions: [
          "Which performance measures and populations matter?",
          "When do trustworthy outcome labels become available?",
          "What evidence triggers review, restriction, or replacement?",
        ],
        scenario: {
          source: "Evaluation operator",
          stimulus: "Reviews the next month's labeled document sample",
          environment:
            "New document types may be present and labels arrive after processing",
          artifact: "Deployed classifier and effectiveness monitoring",
          response:
            "Maintains the required class recall as the document mix changes and exposes any shortfall for review",
          measure:
            "Recall for every supported critical class stays at or above 90% in each agreed monthly sample with at least 500 labeled cases per critical class; counts and uncertainty are reported, and any shortfall is flagged within one working day of evaluation",
        },
        architecture:
          "Versioned predictions, delayed-label joins, population monitoring, and an operational review path help detect deterioration. Monitoring detects a problem; it does not automatically restore model quality.",
        tradeoff:
          "Frequent evaluation needs labels and staff effort. Rapid retraining may recover one measure while introducing new regressions, so updated models still need release checks.",
      },
    },
    {
      id: "deletion-effectiveness",
      name: "Deletion effectiveness",
      definition:
        "Expired or deleted information stays inaccessible through the system paths and recovery processes covered by the requirement.",
      related: ["recoverability", "privacy"],
      parent: "privacy",
      lesson: {
        stakeholder:
          "Deleting a record must not let it reappear the next time someone restores a backup.",
        requirement:
          "Expired or deleted information must remain inaccessible through all system and recovery paths covered by the deletion policy.",
        distinction:
          "A delete action is a capability. Deletion effectiveness concerns the outcome across copies, exports, and recovery. Recoverability may seek to restore data, so the two requirements need an explicit agreement about what may return.",
        questions: [
          "Which copies, processors, and backups are in scope?",
          "When must ordinary access end?",
          "How will restoration avoid making deleted information accessible again?",
        ],
        scenario: {
          source: "Authorized records operator",
          stimulus:
            "Deletes an expired customer record and later rehearses a restore",
          environment:
            "The agreed replica, search, and backup paths are included",
          artifact: "Customer-data lifecycle and restore process",
          response:
            "Removes access and reapplies deletion restrictions before restored data is served",
          measure:
            "The record is inaccessible through covered live paths within 24 hours, and none of the agreed restore exercises exposes it before deletion restrictions have been applied",
        },
        architecture:
          "Deletion propagation, retention boundaries, and restore procedures must share the same policy. Test whether recovery can expose deleted information as well as testing the normal delete operation.",
        tradeoff:
          "Deletion obligations can limit recovery and investigation. Inaccessible backup copies may remain until expiry, which must be explicit in the retention and restoration policy.",
      },
    },
    {
      id: "explanation-faithfulness",
      name: "Explanation faithfulness",
      definition:
        "An explanation reflects the factors that actually influenced the decision being explained.",
      related: ["explainability", "auditability", "provenance"],
      parent: "explainability",
      lesson: {
        stakeholder:
          "The reasons we show must be the reasons the decision actually depended on.",
        requirement:
          "An explanation must reflect the factors that influenced the particular decision being explained.",
        distinction:
          "An explanation can be understandable and plausible while giving reasons that did not drive the decision. Auditability lets a reviewer reconstruct the decision and its evidence. That can help check an explanation, but reconstructing a decision and explaining it faithfully are different outcomes.",
        questions: [
          "What decision process is being explained?",
          "What evidence would show which factors actually influenced it?",
          "Which explanation claims can the chosen evaluation method support?",
        ],
        scenario: {
          source: "Decision reviewer",
          stimulus: "Requests reasons for a particular scored decision",
          environment:
            "The deployed model version and decision inputs are retained",
          artifact: "Explanation service",
          response: "Returns reasons checked against the decision process",
          measure:
            "Every reason in the agreed audit sample is supported by the recorded decision path for the transparent rules model",
        },
        architecture:
          "Checking faithfulness may affect the choice of model, what decision paths are recorded, how records identify the versions used, and how explanations are validated. The evaluation method must suit the model. A test of one rules model cannot establish faithfulness for every kind of model.",
        tradeoff:
          "A model whose decision process is transparent can be easier to verify, but choosing one limits the available modeling approaches. Keeping evidence also raises privacy and storage concerns.",
      },
    },
  ],
  sources: [
    {
      name: "ISO/IEC 25010:2023 product quality model",
      url: "https://www.iso.org/standard/78176.html",
    },
    {
      name: "Software Architecture in Practice, fourth edition: quality attribute chapters",
      url: "https://www.pearson.com/en-us/subject-catalog/p/Bass-Software-Architecture-in-Practice-4th-Edition/P200000000111",
    },
    {
      name: "NIST AI RMF: trustworthy AI characteristics",
      url: "https://airc.nist.gov/airmf-resources/airmf/3-sec-characteristics/",
    },
  ],
};
