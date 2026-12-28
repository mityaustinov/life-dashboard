import type {ReactNode} from "react";

type StorageMessageProps = {
  role?: "status" | "alert";
  children: ReactNode;
};

export default  function StorageMessage({ role, children }: StorageMessageProps) {
  return (
	<div className="storage-message">
		<p role={role}>
		  {children}	
		</p>
	</div>
  );
}
