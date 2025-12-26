import { Inbox, Utensils, Car, Home } from "lucide-react";

const steps = [
  { icon: Inbox, text: "Received" },
  { icon: Utensils, text: "Preparing" },
  { icon: Car, text: "On the way" },
  { icon: Home, text: "Delivered" },
];

const statusStepMap = {
  pending: 0,
  confirmed: 0,
  preparing: 1,
  ready: 2,
  delivered: 3,
};

function TransportTimeline({ status = "pending" }) {
  const currentStep = statusStepMap[status?.toLowerCase()] ?? 0;
  return (
    <div className="flex justify-center w-full">
      <div className="flex items-center w-full">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          return (
            <div
              key={index}
              className={`flex items-center ${
                index === steps.length - 1 ? "" : "w-full"
              }`}
            >
              <div className="text-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full z-10
                    ${
                      isCompleted || isCurrent
                        ? "bg-[#2774AE] text-white"
                        : "bg-gray-200 text-gray-400"
                    }
                    ${
                      isCurrent &&
                      index === 0 &&
                      status?.toLowerCase() === "pending"
                        ? "animate-pulse"
                        : ""
                    }
                  `}
                >
                  <Icon size={20} />
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-[2px] mx-1 ${
                    index < currentStep
                      ? "bg-[#2774AE]"
                      : index === currentStep &&
                        status?.toLowerCase() !== "pending"
                      ? "bg-[#2774AE] animate-pulse"
                      : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TransportTimeline;
